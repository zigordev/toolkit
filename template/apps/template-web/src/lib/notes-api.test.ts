import { createServer, type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { notesApi } from './notes-api.ts';

const visit = vi.hoisted(() => ({ headers: new Headers() }));

vi.mock('next/headers', () => ({ headers: async () => visit.headers }));
vi.mock('./config.ts', () => ({ getConfig: () => ({ API_URL: address() }) }));

let server: Server;
let seen: IncomingHttpHeaders[];

function address(): string {
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

beforeEach(async () => {
  seen = [];
  server = createServer(({ headers }, response) => {
    seen.push(headers);
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ open: 1, done: 0 }));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
});

afterEach(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe('notesApi', () => {
  it('asks the API as the visitor: with their cookie, and under the address they came from', async () => {
    visit.headers = new Headers({
      cookie: 'template.session_token=abc',
      'cf-connecting-ip': '203.0.113.7',
      'x-forwarded-for': '172.18.0.9',
      'user-agent': 'a browser',
    });

    const { data } = await (await notesApi()).GET('/api/v1/notes/counts');

    expect(data).toEqual({ open: 1, done: 0 });
    expect(seen).toEqual([
      expect.objectContaining({
        cookie: 'template.session_token=abc',
        'cf-connecting-ip': '203.0.113.7',
        'x-forwarded-for': '172.18.0.9',
      }),
    ]);
    expect(seen[0]?.['user-agent']).not.toBe('a browser');
  });

  it('sends nothing that the visitor did not send', async () => {
    visit.headers = new Headers();

    await (await notesApi()).GET('/api/v1/notes/counts');

    for (const name of ['cookie', 'cf-connecting-ip', 'x-forwarded-for']) {
      expect(seen[0]).not.toHaveProperty(name);
    }
  });
});
