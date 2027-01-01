import { useTestDatabase } from '@zigordev/test/postgres';
import type { LightMyRequestResponse } from 'fastify';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { watchConsole } from '../test/console.ts';
import {
  appUrl,
  Browser,
  type Harness,
  PhoneApp,
  registerVerified,
  startHarness,
  strongPassword,
  whileAway,
} from '../test/harness.ts';

const database = useTestDatabase();
const email = 'ada@example.com';
let harness: Harness;
let owner: Browser;
let printed: string[];

beforeAll(async () => {
  harness = await startHarness({
    databaseUrl: database.url,
    appSchemes: ['template'],
    deleteUserData: async () => {
      throw new TypeError(`no data of ${email} can go`);
    },
  });
  owner = new Browser(harness.app);
  await registerVerified(harness, owner, email);
});

beforeEach(() => {
  printed = watchConsole();
  harness.logs.length = 0;
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await harness.close();
});

function errors(): Record<string, unknown>[] {
  return harness.logs.filter(({ level }) => level === 'error');
}

function signInRequest(): Request {
  return new Request(new URL('/api/auth/sign-in/email', appUrl), {
    method: 'POST',
    headers: { origin: appUrl, 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: strongPassword }),
  });
}

describe('a route of sign-in that fails', () => {
  it('logs an error that is not from the database in one line, and prints nothing', async () => {
    await owner.post('/api/auth/delete-user', {});
    await harness.auth.settle();
    const message = harness.outbox.findLast(({ kind }) => kind === 'delete-account');

    const response = await owner.visit(message?.kind === 'delete-account' ? message.url : appUrl);

    expect([response.statusCode, response.body]).toEqual([500, 'null']);
    expect(errors()).toEqual([
      expect.objectContaining({ event: 'auth.account_deletion_failed' }),
      expect.objectContaining({
        event: 'auth.library_error',
        message: 'TypeError',
        error: {
          name: 'TypeError',
          message: 'no data of [email] can go',
          stack: expect.stringMatching(/^TypeError: no data of \[email\] can go\n {4}at /),
        },
      }),
    ]);
    expect(printed).toEqual([]);
  });

  it('logs a failure of a request from the phone app as well', async () => {
    const phone = new PhoneApp(harness.app);

    const response = await whileAway(harness, 'users', () =>
      phone.post('/api/auth/sign-in/email', { email, password: strongPassword })
    );

    expect([response.statusCode, response.body]).toEqual([500, 'null']);
    expect(errors()).toEqual([expect.objectContaining({ event: 'auth.library_error' })]);
    expect(printed).toEqual([]);
  });

  it('answers the same empty 500 to an app that holds sign-in without Fastify', async () => {
    const response = await whileAway(harness, 'users', () => harness.auth.handler(signInRequest()));

    expect([response.status, response.statusText, response.body, [...response.headers]]).toEqual([
      500,
      'Internal Server Error',
      null,
      [],
    ]);
    expect(errors()).toEqual([expect.objectContaining({ event: 'auth.library_error' })]);
    expect(printed).toEqual([]);
  });
});

describe('a list of sessions that the database fails to read', () => {
  it('says why in one line, and gets the same empty 500', async () => {
    const { internalAdapter } = await harness.auth.betterAuth.$context;
    const { listSessions } = internalAdapter;
    vi.spyOn(internalAdapter, 'listSessions').mockImplementation((...asked) =>
      whileAway(harness, 'sessions', () => listSessions(...asked))
    );

    const response = await owner.get('/api/auth/list-sessions');

    const reason = /^Failed query: select .* from "sessions" where .*\nparams: \[redacted\]$/;
    expect([response.statusCode, response.body]).toEqual([500, 'null']);
    expect(errors()).toEqual([
      expect.objectContaining({
        event: 'auth.library_error',
        message: 'Error',
        error: {
          name: 'Error',
          message: expect.stringMatching(reason),
          stack: expect.stringMatching(/\n {4}at /),
        },
      }),
    ]);
    expect(printed).toEqual([]);
  });
});

describe('a failure before the route, as when the counts of the rate limit are away', () => {
  it('is left to the API, which logs it and answers it in its own form', async () => {
    const response = await whileAway(harness, 'rate_limits', () =>
      owner.post('/api/auth/sign-in/email', { email, password: strongPassword })
    );

    expect(response.statusCode).toBe(500);
    expect(response.json()).toMatchObject({ title: 'Internal server error' });
    expect(errors()).toEqual([expect.objectContaining({ event: 'request.failed' })]);
    expect(printed).toEqual([]);
  });

  it('is thrown to an app that holds sign-in without Fastify', async () => {
    await whileAway(harness, 'rate_limits', () =>
      expect(harness.auth.handler(signInRequest())).rejects.toThrow(/^Failed query: /)
    );

    expect(errors()).toEqual([]);
    expect(printed).toEqual([]);
  });
});

describe('a request that sign-in refuses', () => {
  const inject = (headers: Record<string, string>, payload: string) =>
    harness.app.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      headers: { origin: appUrl, 'x-forwarded-for': owner.ip, ...headers },
      payload,
    });

  it.each<[string, number, () => Promise<LightMyRequestResponse>]>([
    [
      'a body that is not JSON',
      400,
      () => inject({ 'content-type': 'application/json' }, `{"email": "${email}"`),
    ],
    ['another type of body', 415, () => inject({ 'content-type': 'text/plain' }, email)],
    [
      'the address of another site',
      403,
      () => owner.post('/api/auth/sign-out', { callbackURL: `https://evil.example/${email}` }),
    ],
    [
      'another origin',
      403,
      () => owner.post('/api/auth/sign-out', {}, { origin: 'https://evil.example' }),
    ],
  ])('prints nothing: %s', async (_refused, status, ask) => {
    const response = await ask();

    expect(response.statusCode).toBe(status);
    expect(printed).toEqual([]);
  });
});
