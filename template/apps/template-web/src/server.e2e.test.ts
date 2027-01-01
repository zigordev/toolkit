import { type ChildProcess, spawn } from 'node:child_process';
import { lookup } from 'node:dns/promises';
import { existsSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { createRequire } from 'node:module';
import {
  type AddressInfo,
  createServer as createTcpServer,
  type Server as TcpServer,
} from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { asHtml, textsIn } from '../test/texts.ts';
import { defaultLocale } from './i18n/locales.ts';

interface Attribute {
  readonly key: string;
  readonly value: { readonly stringValue?: string };
}

interface ExportedSpan {
  readonly name: string;
  readonly kind: number;
  readonly traceId: string;
  readonly attributes: readonly Attribute[];
}

const serverKind = 2;
const clientKind = 3;
const folder = fileURLToPath(new URL('..', import.meta.url));
const next = createRequire(import.meta.url).resolve('next/dist/bin/next');
let api: Server;
let receiver: Server;
let child: ChildProcess | undefined;
let bodies: { path: string; body: Record<string, unknown> }[];
let calls: { path: string; traceparent: string | undefined; visitor: string | undefined }[];

function listen(server: Server): Promise<void> {
  return new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
}

function address(server: Server): string {
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

beforeEach(async () => {
  bodies = [];
  calls = [];
  api = createServer((request, response) => {
    const { traceparent, 'cf-connecting-ip': visitor } = request.headers;
    const path = request.url ?? '';
    calls.push({
      path,
      traceparent: typeof traceparent === 'string' ? traceparent : undefined,
      visitor: typeof visitor === 'string' ? visitor : undefined,
    });
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify(path === '/health' ? { status: 'ok' } : null));
  });
  receiver = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => {
      bodies.push({
        path: request.url ?? '',
        body: JSON.parse(Buffer.concat(chunks).toString()) as Record<string, unknown>,
      });
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end('{}');
    });
  });
  await Promise.all([listen(api), listen(receiver)]);
});

afterEach(async () => {
  child?.kill('SIGKILL');
  child = undefined;
  await Promise.all([
    new Promise((resolve) => api.close(resolve)),
    new Promise((resolve) => receiver.close(resolve)),
  ]);
});

function listenOn(server: TcpServer, port: number, host: string): Promise<boolean> {
  return new Promise((resolve) => {
    server.once('error', () => resolve(false));
    server.listen(port, host, () => resolve(true));
  });
}

async function freePort(): Promise<number> {
  const found = await lookup('localhost', { all: true });
  const [first = 'localhost', ...others] = [...new Set(found.map((entry) => entry.address))];
  for (let tries = 0; tries < 100; tries += 1) {
    const probe = createTcpServer();
    await listenOn(probe, 0, first);
    const { port } = probe.address() as AddressInfo;
    const checks = others.map((host) => ({ host, server: createTcpServer() }));
    const free = await Promise.all(checks.map(({ host, server }) => listenOn(server, port, host)));
    await Promise.all(
      [probe, ...checks.map(({ server }) => server)].map(
        (server) => new Promise((resolve) => server.close(resolve))
      )
    );
    if (free.every(Boolean)) {
      return port;
    }
  }
  throw new Error('no port was free on every address of localhost');
}

async function until(condition: () => boolean | Promise<boolean>, seconds: number): Promise<void> {
  const deadline = Date.now() + seconds * 1000;
  while (Date.now() < deadline) {
    if (await condition()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`gave up after ${seconds} seconds`);
}

interface Started {
  readonly base: string;
  readonly exited: Promise<number | null>;
  readonly output: () => string;
  readonly errors: () => string;
  readonly stop: () => Promise<{ code: number | null; milliseconds: number }>;
}

async function start(env: Record<string, string>): Promise<Started> {
  expect(existsSync(join(folder, '.next', 'BUILD_ID')), 'run pnpm build first').toBe(true);
  const port = await freePort();
  const base = `http://localhost:${port}`;
  const started = spawn(
    process.execPath,
    ['--import', '@zigordev/otel/register', next, 'start', '-p', String(port), '-H', 'localhost'],
    {
      cwd: folder,
      env: {
        NODE_ENV: 'production',
        NEXT_TELEMETRY_DISABLED: '1',
        NEXT_OTEL_FETCH_DISABLED: '1',
        OTEL_EXPORTER_OTLP_ENDPOINT: address(receiver),
        OTEL_EXPORTER_OTLP_PROTOCOL: 'http/json',
        OTEL_METRIC_EXPORT_INTERVAL: '600000',
        APP_URL: 'http://template.localhost',
        API_URL: address(api),
        ...env,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );
  child = started;
  let stdout = '';
  let stderr = '';
  started.stdout.on('data', (chunk: Buffer) => {
    stdout += chunk.toString();
  });
  started.stderr.on('data', (chunk: Buffer) => {
    stderr += chunk.toString();
  });
  const exited = new Promise<number | null>((resolve) => started.on('exit', resolve));
  return {
    base,
    exited,
    output: () => stdout,
    errors: () => stderr,
    stop: async () => {
      const asked = Date.now();
      started.kill('SIGTERM');
      const code = await exited;
      return { code, milliseconds: Date.now() - asked };
    },
  };
}

async function ready(server: Started): Promise<void> {
  const answering = (): Promise<boolean> =>
    fetch(`${server.base}/health`).then(
      (response) => response.ok,
      () => false
    );
  await until(answering, 20).catch(() => {
    throw new Error(`the web app did not get ready:\n${server.output()}\n${server.errors()}`);
  });
}

function jsonLines(output: string): Record<string, unknown>[] {
  return output
    .split('\n')
    .filter((line) => line.startsWith('{'))
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

function spans(): ExportedSpan[] {
  return bodies
    .filter((entry) => entry.path === '/v1/traces')
    .flatMap((entry) => entry.body.resourceSpans as { scopeSpans: { spans: ExportedSpan[] }[] }[])
    .flatMap((resource) => resource.scopeSpans.flatMap((scope) => scope.spans));
}

describe('the web app as a process', () => {
  it('shows the front page, and answers its health route with its version', async () => {
    const server = await start({
      OTEL_SERVICE_NAME: 'template-web',
      OTEL_SERVICE_VERSION: '1f3a9c2',
    });
    await ready(server);

    const page = await fetch(`${server.base}/`);
    const health = await fetch(`${server.base}/health`);

    expect(page.status).toBe(200);
    expect(await page.text()).toContain(asHtml(textsIn(defaultLocale)('front.title')));
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({
      status: 'ok',
      service: 'template-web',
      version: '1f3a9c2',
      components: { api: { status: 'up' } },
    });
  }, 60_000);

  it('carries the trace of a page, and the address of its visitor, into its call to the API', async () => {
    const server = await start({ OTEL_SERVICE_NAME: 'template-web' });
    await ready(server);

    const headers = {
      cookie: 'template.session_token=ended',
      'cf-connecting-ip': '203.0.113.7',
    };
    await (await fetch(`${server.base}/`, { headers })).text();
    await until(() => spans().some((span) => span.kind === clientKind), 15);

    const page = spans().find((span) => span.kind === serverKind && span.name === 'GET /[locale]');
    const [call, ...others] = spans().filter((span) => span.kind === clientKind);
    const session = calls.find((entry) => entry.path.startsWith('/api/auth/get-session'));
    expect(page).toBeDefined();
    expect(call?.traceId).toBe(page?.traceId);
    expect(others).toEqual([]);
    expect(session?.traceparent).toContain(page?.traceId);
    expect(session?.visitor).toBe('203.0.113.7');
    expect(spans().filter((span) => span.name.includes('/health'))).toEqual([]);
  }, 60_000);

  it('writes service.started as a JSON line, with its name and version', async () => {
    const server = await start({
      OTEL_SERVICE_NAME: 'template-web',
      OTEL_SERVICE_VERSION: '1f3a9c2',
    });
    await ready(server);

    expect(jsonLines(server.output())).toContainEqual(
      expect.objectContaining({
        level: 'info',
        event: 'service.started',
        service: 'template-web',
        release: '1f3a9c2',
      })
    );
  }, 60_000);

  it('prints nothing but JSON lines, the lines of Next.js included', async () => {
    const server = await start({ OTEL_SERVICE_NAME: 'template-web' });
    await ready(server);
    await (await fetch(`${server.base}/`)).text();

    const printed = server
      .output()
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line) as Record<string, unknown>);
    expect(server.errors()).toBe('');
    expect(
      printed.filter((line) => line.service !== 'template-web' || line.level !== 'info')
    ).toEqual([]);
    expect(printed.filter((line) => line.source === 'console').map((line) => line.message)).toEqual(
      expect.arrayContaining([expect.stringContaining('Next.js')])
    );
  }, 60_000);

  it('stops at once with code 1, and says which settings are missing, when some are', async () => {
    const server = await start({ APP_URL: '', API_URL: '' });

    const code = await server.exited;

    expect(code).toBe(1);
    expect(server.errors()).toContain('- OTEL_SERVICE_NAME: is missing');
    expect(server.errors()).toContain('- APP_URL: is missing');
    expect(server.errors()).toContain('- API_URL: is missing');
    expect(jsonLines(server.output()).map((line) => line.event)).not.toContain('service.started');
  }, 60_000);

  it('stops within seconds of a SIGTERM', async () => {
    const server = await start({ OTEL_SERVICE_NAME: 'template-web' });
    await ready(server);

    const stopped = await server.stop();

    expect(stopped.milliseconds).toBeLessThan(10_000);
    expect([0, 143]).toContain(stopped.code);
  }, 60_000);
});
