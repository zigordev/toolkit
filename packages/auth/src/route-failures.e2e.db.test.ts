import { type ChildProcessByStdio, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { useTestDatabase } from '@zigordev/test/postgres';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { appUrl, strongPassword } from '../test/harness.ts';

interface Span {
  readonly traceId: string;
  readonly name: string;
  readonly status: { readonly code?: number; readonly message?: string };
  readonly events?: readonly unknown[];
}

interface Traces {
  readonly resourceSpans: readonly {
    readonly scopeSpans: readonly { readonly spans: readonly Span[] }[];
  }[];
}

type Line = Readonly<Record<string, unknown>>;
type Call = readonly [method: 'GET' | 'POST', path: string, body?: object];

interface Failure {
  readonly name: string;
  readonly breaks: string;
  readonly mends: string;
  readonly call: Call;
}

interface Outcome {
  readonly name: string;
  readonly traceId: string;
  readonly status: number;
  readonly body: string;
}

const visitor = {
  email: 'ada.lovelace@example.com',
  name: 'Ada Notable Lovelace',
  address: '203.0.113.77',
  agent: 'browser-of-ada/1.0',
};
const newcomer = { email: 'grace.hopper@example.com', name: 'Grace Notable Hopper' };
const password = strongPassword;

function away(table: string) {
  return {
    breaks: `alter table ${table} rename to away`,
    mends: `alter table away rename to ${table}`,
  };
}

function refusingWrites(table: string) {
  return {
    breaks: `alter table ${table} add constraint closed check (false) not valid`,
    mends: `alter table ${table} drop constraint closed`,
  };
}

const failures: readonly Failure[] = [
  {
    name: 'a sign-up',
    ...away('accounts'),
    call: ['POST', '/api/auth/sign-up/email', { ...newcomer, password }],
  },
  {
    name: 'a sign-in',
    ...away('sessions'),
    call: ['POST', '/api/auth/sign-in/email', { email: visitor.email, password }],
  },
  {
    name: 'a link for a new password',
    ...away('users'),
    call: ['POST', '/api/auth/request-password-reset', { email: visitor.email }],
  },
  {
    name: 'a new password',
    ...refusingWrites('accounts'),
    call: [
      'POST',
      '/api/auth/change-password',
      { currentPassword: password, newPassword: `${password} again` },
    ],
  },
  {
    name: 'the secrets of two-factor',
    ...refusingWrites('two_factors'),
    call: ['POST', '/api/auth/two-factor/enable', { password }],
  },
  {
    name: 'the session, for a page',
    ...away('sessions'),
    call: ['GET', '/api/auth/get-session'],
  },
  {
    name: 'the session, for a route of the product',
    ...away('sessions'),
    call: ['GET', '/api/v1/me'],
  },
];

const database = useTestDatabase();
const outcomes: Outcome[] = [];
const spans: Span[] = [];
let receiver: Server;
let service: ChildProcessByStdio<null, Readable, Readable>;
let exited: Promise<number | null>;
let stdout = '';
let stderr = '';
let sessionToken: string;

function startReceiver(): Promise<void> {
  receiver = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => {
      if (request.url === '/v1/traces') {
        const { resourceSpans } = JSON.parse(Buffer.concat(chunks).toString()) as Traces;
        spans.push(
          ...resourceSpans.flatMap(({ scopeSpans }) => scopeSpans.flatMap((scope) => scope.spans))
        );
      }
      response.writeHead(200, { 'content-type': 'application/json' }).end('{}');
    });
  });
  return new Promise((resolve) => receiver.listen(0, '127.0.0.1', resolve));
}

function startService(): Promise<string> {
  service = spawn(process.execPath, ['--import', '@zigordev/otel/register', 'test/service.ts'], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    env: {
      AUTH_URL: appUrl,
      DATABASE_URL: database.url,
      OTEL_SERVICE_NAME: 'auth-service',
      OTEL_EXPORTER_OTLP_ENDPOINT: `http://127.0.0.1:${(receiver.address() as AddressInfo).port}`,
      OTEL_EXPORTER_OTLP_PROTOCOL: 'http/json',
      OTEL_METRIC_EXPORT_INTERVAL: '600000',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  exited = new Promise((resolve) => service.on('exit', resolve));
  service.stderr.on('data', (chunk: Buffer) => {
    stderr += chunk.toString();
  });
  return new Promise((resolve, reject) => {
    service.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
      const origin = /Server listening at (http:[^"]+)"/.exec(stdout)?.[1];
      if (origin !== undefined) {
        resolve(origin);
      }
    });
    void exited.then(() => reject(new Error(`the service did not start: ${stderr}${stdout}`)));
  });
}

beforeAll(async () => {
  await startReceiver();
  const origin = await startService();
  let cookie = '';
  const ask = ([method, path, body]: Call, traceId: string = randomBytes(16).toString('hex')) =>
    fetch(`${origin}${path}`, {
      method,
      headers: {
        origin: appUrl,
        'x-forwarded-for': visitor.address,
        'user-agent': visitor.agent,
        traceparent: `00-${traceId}-${randomBytes(8).toString('hex')}-01`,
        cookie,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  const pool = new pg.Pool({ connectionString: database.url, max: 1 });
  const { email, name } = visitor;
  await ask(['POST', '/api/auth/sign-up/email', { email, name, password }]);
  await pool.query('update users set email_verified = true');
  const signedIn = await ask(['POST', '/api/auth/sign-in/email', { email, password }]);
  cookie = signedIn.headers
    .getSetCookie()
    .map((line) => line.split(';')[0])
    .join('; ');
  sessionToken = (await pool.query('select token from sessions')).rows[0].token;

  for (const failure of failures) {
    const traceId = randomBytes(16).toString('hex');
    await pool.query(failure.breaks);
    const response = await ask(failure.call, traceId);
    await pool.query(failure.mends);
    const body = await response.text();
    outcomes.push({ name: failure.name, traceId, status: response.status, body });
  }
  await pool.end();
  service.kill('SIGTERM');
  await exited;
}, 60_000);

afterAll(async () => {
  service.kill('SIGKILL');
  await new Promise((resolve) => receiver.close(resolve));
});

function linesOf({ traceId }: Outcome): Line[] {
  return stdout
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as Line)
    .filter((line) => line.traceId === traceId);
}

function valuesIn(text: string): string[] {
  const known = [...Object.values(visitor), ...Object.values(newcomer), sessionToken];
  return [
    ...known.filter((value) => text.includes(value)),
    ...(text.match(/params: (?!\[redacted\]).{0,80}|[0-9a-f]{32}:[0-9a-f]{64}/gs) ?? []),
  ];
}

const redacted = expect.stringMatching(/^Failed query: .+\nparams: \[redacted\]$/s);

describe('a service whose database fails under sign-in', () => {
  it('answers a 500 that tells nothing of the fault', () => {
    const answers = Object.fromEntries(
      outcomes.map(({ name, status, body }) => [name, `${status} ${body}`])
    );

    expect(answers).toEqual({
      'a sign-up': '500 null',
      'a sign-in': '500 null',
      'a link for a new password': '500 null',
      'a new password': '500 null',
      'the secrets of two-factor': '500 null',
      'the session, for a page':
        '500 {"message":"Failed to get session","code":"FAILED_TO_GET_SESSION"}',
      'the session, for a route of the product': expect.stringMatching(
        /^500 \{.*"title":"Internal server error"/
      ),
    });
  });

  it('writes one line for each, by its own logger, and prints nothing else', async () => {
    const written = Object.fromEntries(
      outcomes.map((outcome) => [
        outcome.name,
        linesOf(outcome).map(({ event, source }) => source ?? event),
      ])
    );

    expect(stderr).toBe('');
    expect(await exited).toBe(0);
    expect(written).toEqual({
      'a sign-up': ['auth.library_error'],
      'a sign-in': ['auth.library_error'],
      'a link for a new password': ['auth.library_error'],
      'a new password': ['auth.library_error'],
      'the secrets of two-factor': ['auth.library_error'],
      'the session, for a page': ['auth.library_error'],
      'the session, for a route of the product': ['auth.library_error', 'request.failed'],
    });
  });

  it('tells in the line which query failed and where, and no value of the request', () => {
    const errors = outcomes
      .flatMap(linesOf)
      .filter(({ event }) => event === 'auth.library_error')
      .map(({ error }) => error);

    expect(errors).toEqual(
      failures.map(() => ({
        name: 'Error',
        message: redacted,
        stack: expect.stringMatching(/\nparams: \[redacted\]\n {4}at /),
      }))
    );
    expect(valuesIn(stdout)).toEqual([]);
  });

  it('tells the same in the trace, and no value of the request', () => {
    const failed = outcomes.map(({ traceId }) =>
      spans.find(
        (span) => span.traceId === traceId && span.name.startsWith('db ') && span.status.code === 2
      )
    );

    expect(failed).toEqual(
      failures.map(() =>
        expect.objectContaining({
          status: { code: 2, message: redacted },
          events: [expect.objectContaining({ name: 'exception' })],
        })
      )
    );
    expect(valuesIn(JSON.stringify(spans))).toEqual([]);
  });
});
