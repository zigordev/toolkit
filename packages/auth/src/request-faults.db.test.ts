import { randomUUID } from 'node:crypto';
import { useTestDatabase } from '@zigordev/test/postgres';
import type { LightMyRequestResponse } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  appUrl,
  Browser,
  type Harness,
  registerVerified,
  startHarness,
  strongPassword,
} from '../test/harness.ts';
import { createNextAuth } from './next.ts';
import {
  createSoftwarePasskey,
  type PasskeyCreationOptions,
  type PasskeyRegistration,
} from './testing.ts';

const database = useTestDatabase();
let harness: Harness;
let owner: Browser;
let passkeyId: string;

async function addPasskey(
  change: (registration: PasskeyRegistration) => Record<string, unknown>
): Promise<LightMyRequestResponse> {
  const options = await owner.get('/api/auth/passkey/generate-register-options');
  const creation = options.json() as PasskeyCreationOptions;
  return owner.post(
    '/api/auth/passkey/verify-registration',
    change(createSoftwarePasskey().register(creation, appUrl))
  );
}

function send(browser: Browser, request: string, body?: unknown, extra?: Record<string, string>) {
  const [method, path] = request.split(' ');
  return method === 'GET'
    ? browser.get(`/api/auth${path}`, extra)
    : browser.post(`/api/auth${path}`, body, extra);
}

function zeroByteIn(...fields: string[]) {
  return {
    code: 'VALIDATION_ERROR',
    message: fields
      .map((field) => `[${field}] holds a zero byte (U+0000), which no text may hold`)
      .join('; '),
  };
}

async function errorsDuring(work: () => Promise<unknown>): Promise<unknown[]> {
  const before = harness.logs.length;
  await work();
  return harness.logs.slice(before).filter(({ level }) => level === 'error');
}

beforeAll(async () => {
  harness = await startHarness({
    databaseUrl: database.url,
    methods: ['email', 'google', 'passkey'],
    config: { AUTH_GOOGLE_CLIENT_ID: 'id', AUTH_GOOGLE_CLIENT_SECRET: 'secret' },
  });
  owner = new Browser(harness.app);
  await registerVerified(harness, owner, 'ada@example.com');
  const added = await addPasskey((response) => ({ response, name: 'Laptop' }));
  passkeyId = (added.json() as { id: string }).id;
});

afterAll(async () => {
  await harness.close();
});

describe('a zero byte in a request', () => {
  it.each<[string, string, unknown]>([
    ['POST /reset-password', 'body.token', { token: 'a\0b', newPassword: strongPassword }],
    ['POST /reset-password?token=a%00b', 'query.token', { newPassword: strongPassword }],
  ])('gets a stranger a 400 from %s, which names %s', async (request, field, body) => {
    const response = await send(new Browser(harness.app), request, body);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual(zeroByteIn(field));
  });

  it.each<[string, string, unknown?]>([
    ['POST /update-user', 'body.name', { name: 'a\0b' }],
    ['POST /update-user', 'body.image', { image: 'a\0b' }],
    ['POST /delete-user', 'body.token', { token: 'a\0b' }],
    ['GET /delete-user/callback?token=a%00b', 'query.token'],
    ['POST /revoke-session', 'body.token', { token: 'a\0b' }],
    ['POST /passkey/update-passkey', 'body.id', { id: 'a\0b', name: 'Laptop' }],
    ['POST /passkey/delete-passkey', 'body.id', { id: 'a\0b' }],
  ])('gets a signed-in user a 400 from %s, which names %s', async (request, field, body) => {
    const response = await send(owner, request, body);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual(zeroByteIn(field));
  });

  it('gets a 400 in the new name of a passkey, also when the route trims it first', async () => {
    const names = ['a\0b', ' a\0b '];

    const responses = await Promise.all(
      names.map((name) => send(owner, 'POST /passkey/update-passkey', { id: passkeyId, name }))
    );

    expect(responses.map((response) => response.statusCode)).toEqual([400, 400]);
    expect(responses.map((response) => response.json())).toEqual([
      zeroByteIn('body.name'),
      zeroByteIn('body.name'),
    ]);
  });

  it('gets a 400 in a new passkey, which is not kept, alone and in a transaction', async () => {
    const inName = await addPasskey((response) => ({ response, name: 'a\0b' }));
    const inTransaction = await addPasskey((response) => ({
      response,
      name: 'a\0b',
      createSession: true,
    }));
    const inTransports = await addPasskey((registration) => ({
      response: {
        ...registration,
        response: { ...registration.response, transports: ['internal', 'a\0b'] },
      },
    }));

    const responses = [inName, inTransaction, inTransports];
    expect(responses.map((response) => response.statusCode)).toEqual([400, 400, 400]);
    expect(responses.map((response) => response.json())).toEqual([
      zeroByteIn('body.name'),
      zeroByteIn('body.name'),
      zeroByteIn('body.response'),
    ]);
    expect(await harness.query('select name from passkeys')).toEqual([{ name: 'Laptop' }]);
  });

  it('gets a 400 in the passkey that a stranger signs in with, and counts as refused', async () => {
    const stranger = new Browser(harness.app);
    await stranger.get('/api/auth/passkey/generate-authenticate-options');

    const response = await send(stranger, 'POST /passkey/verify-authentication', {
      response: { id: 'a\0b' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual(zeroByteIn('body.response'));
    expect(harness.events('auth.sign_in_failed').at(-1)).toMatchObject({
      method: 'passkey',
      reason: 'validation_error',
    });
  });

  it('is no failure of the service in the log', async () => {
    const errors = await errorsDuring(async () => {
      await send(owner, 'POST /update-user', { name: 'a\0b' });
      await send(owner, 'GET /delete-user/callback?token=a%00b');
      await addPasskey((response) => ({ response, name: 'a\0b' }));
    });

    expect(errors).toEqual([]);
  });

  it('is named in every field that holds one, but never in a password', async () => {
    const both = await send(owner, 'POST /update-user', { name: '\0', image: '\0', theme: 'dark' });
    const reset = await send(new Browser(harness.app), 'POST /reset-password', {
      token: '\0',
      newPassword: `${strongPassword}\0`,
    });

    expect(both.json()).toEqual(zeroByteIn('body.name', 'body.image'));
    expect(reset.json()).toEqual(zeroByteIn('body.token'));
  });

  it('is named in 20 fields at most, however many hold one', async () => {
    const fields = Array.from({ length: 10_000 }, (_none, index) => `field${index}`);

    const response = await send(owner, 'POST /revoke-session', {
      token: '\0',
      ...Object.fromEntries(fields.map((field) => [field, '\0'])),
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual(
      zeroByteIn('body.token', ...fields.slice(0, 19).map((field) => `body.${field}`))
    );
  });

  it('is found in a moment, however deep the rest of the request is', async () => {
    const levels = 40_000;
    const deep = `${'{"note":"\\u0000","in":'.repeat(levels)}{}${'}'.repeat(levels)}`;

    const response = await harness.app.inject({
      method: 'POST',
      url: '/api/auth/reset-password',
      headers: { 'content-type': 'application/json', origin: appUrl },
      payload: `{"token":"\\u0000","newPassword":"${strongPassword}","deep":${deep}}`,
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual(zeroByteIn('body.token', 'body.deep'));
  });

  it('is told to the request that sent it when many arrive at once', async () => {
    const responses = await Promise.all(
      Array.from({ length: 20 }, (_none, index) =>
        send(owner, 'POST /update-user', index % 2 === 0 ? { name: 'Ada' } : { image: '\0' })
      )
    );

    expect(responses.map((response) => response.json())).toEqual(
      Array.from({ length: 20 }, (_none, index) =>
        index % 2 === 0 ? { status: true } : zeroByteIn('body.image')
      )
    );
  });

  it('gets the same 400 when Next.js runs sign-in itself', async () => {
    const { handlers } = createNextAuth({ auth: harness.auth });
    const headers = {
      'content-type': 'application/json',
      cookie: owner.cookieHeader(),
      origin: appUrl,
    };

    const post = await handlers.POST(
      new Request(`${appUrl}/api/auth/update-user`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: 'a\0b' }),
      })
    );
    const get = await handlers.GET(
      new Request(`${appUrl}/api/auth/delete-user/callback?token=a%00b`, { headers })
    );

    expect([post.status, get.status]).toEqual([400, 400]);
    expect(await post.json()).toEqual(zeroByteIn('body.name'));
    expect(await get.json()).toEqual(zeroByteIn('query.token'));
  });
});

describe('a name or an image that is no text', () => {
  const others = [5, true, { a: 1 }, ['a']];
  const stored = () => harness.query('select name, image from users order by email');

  it.each<[string, unknown]>([
    ['name', null],
    ...others.map((value): [string, unknown] => ['name', value]),
    ...others.map((value): [string, unknown] => ['image', value]),
  ])('gets the 400 that a sign-up gets, and is not stored: %s as %j', async (field, value) => {
    const before = await stored();

    const signUp = await send(new Browser(harness.app), 'POST /sign-up/email', {
      email: 'odd@example.com',
      password: strongPassword,
      name: 'Odd',
      [field]: value,
    });
    const response = await send(owner, 'POST /update-user', { [field]: value });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual(signUp.json());
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(await stored()).toEqual(before);
  });

  it('is named with its type, in both fields at once', async () => {
    const response = await send(owner, 'POST /update-user', {
      name: null,
      image: 5,
      theme: 'dark',
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      code: 'VALIDATION_ERROR',
      message:
        '[body.name] Invalid input: expected string, received null; ' +
        '[body.image] Invalid input: expected string, received number',
    });
  });

  it('does not keep the same request from renewing the session', async () => {
    const hoursLeft = async () =>
      (
        await harness.query<{ hours: number }>(
          'select (extract(epoch from max(expires_at) - now()) / 3600)::int as hours from sessions'
        )
      )[0]?.hours;
    await harness.query("update sessions set expires_at = now() + interval '25 hours'");
    const before = await hoursLeft();

    const response = await send(owner, 'POST /update-user', { name: null });

    expect(response.statusCode).toBe(400);
    expect([before, await hoursLeft()]).toEqual([25, 7 * 24]);
  });

  it('is no failure of the service in the log', async () => {
    const errors = await errorsDuring(() => send(owner, 'POST /update-user', { name: null }));

    expect(errors).toEqual([]);
  });
});

describe('half an emoji in the name that an authenticator app shows', () => {
  function enable(issuer: string, password = strongPassword) {
    const browser = new Browser(harness.app);
    browser.store(owner.cookieHeader().split('; '));
    return send(browser, 'POST /two-factor/enable', { password, issuer });
  }
  const secrets = () => harness.query<{ secret: string }>('select secret from two_factors');

  it('gets a 400 that names it, and no secret is kept', async () => {
    let response: LightMyRequestResponse | undefined;

    const errors = await errorsDuring(async () => {
      response = await enable('Pools \ud83d');
    });

    expect(response?.statusCode).toBe(400);
    expect(response?.json()).toEqual({
      code: 'VALIDATION_ERROR',
      message: '[body.issuer] holds half a character (a lone surrogate), which no text may hold',
    });
    expect(await secrets()).toEqual([]);
    expect(errors).toEqual([]);
  });

  it('gets the 400 as well while another secret waits for its first code, which stays', async () => {
    const begun = await enable('Pools \u{1f600}');
    const before = await secrets();

    const response = await enable('Pools \ud83d');

    expect(begun.statusCode).toBe(200);
    expect((begun.json() as { totpURI: string }).totpURI).toContain('Pools%20%F0%9F%98%80');
    expect(response.statusCode).toBe(400);
    expect(before).toHaveLength(1);
    expect(await secrets()).toEqual(before);
  });

  it('counts after a wrong password, and after two-factor that is already on', async () => {
    const wrong = await enable('\ud83d', 'not the password at all');
    await harness.query('update two_factors set verified = true');
    const on = await enable('\ud83d');

    expect([wrong.statusCode, on.statusCode]).toEqual([400, 400]);
    expect(wrong.json()).toMatchObject({ code: 'INVALID_PASSWORD' });
    expect(on.json()).toMatchObject({ code: 'TOTP_ALREADY_ENABLED' });
  });
});

describe('an id that is not a uuid', () => {
  const requests = [
    ['POST /passkey/update-passkey', { name: 'Phone' }],
    ['POST /passkey/delete-passkey', {}],
  ] as const;

  it.each(requests)('gets the answer of an unknown passkey from %s', async (request, body) => {
    const unknown = await send(owner, request, { ...body, id: randomUUID() });
    const ids = ['abc', '1', `${passkeyId} `, `${passkeyId}0`, `{${passkeyId}`, 'null', '🔑'];

    const errors = await errorsDuring(async () => {
      for (const id of ids) {
        const response = await send(owner, request, { ...body, id });
        expect([id, response.statusCode]).toEqual([id, unknown.statusCode]);
        expect(response.json()).toEqual(unknown.json());
      }
    });

    expect(unknown.statusCode).toBe(404);
    expect(unknown.json()).toMatchObject({ code: 'PASSKEY_NOT_FOUND' });
    expect(errors).toEqual([]);
  });

  it('counts before a zero byte in the new name', async () => {
    const response = await send(owner, 'POST /passkey/update-passkey', { id: 'abc', name: '\0' });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'PASSKEY_NOT_FOUND' });
  });

  it('is not one that PostgreSQL reads in another form', async () => {
    const forms = [
      passkeyId.toUpperCase(),
      `{${passkeyId}}`,
      passkeyId.replaceAll('-', ''),
      passkeyId,
    ];

    for (const id of forms) {
      const response = await send(owner, 'POST /passkey/update-passkey', { id, name: 'Laptop' });
      expect([id, response.statusCode]).toEqual([id, 200]);
      expect(response.json()).toMatchObject({ passkey: { id: passkeyId, name: 'Laptop' } });
    }
  });
});

describe('every other answer', () => {
  it.each<[string, unknown]>([
    ['POST /update-user', { name: '\0' }],
    ['POST /delete-user', { token: '\0' }],
    ['POST /revoke-session', { token: '\0' }],
    ['POST /passkey/update-passkey', { id: '\0', name: 'Laptop' }],
    ['POST /passkey/update-passkey', { id: 'abc', name: 'Laptop' }],
    ['POST /passkey/delete-passkey', { id: '\0' }],
    ['POST /passkey/delete-passkey', { id: 'abc' }],
    ['POST /passkey/verify-registration', { response: {}, name: '\0' }],
    ['POST /update-user', { name: null }],
    ['POST /update-user', { image: { a: 1 } }],
    ['POST /two-factor/enable', { password: strongPassword, issuer: '\ud83d' }],
  ])('stays for a stranger, who learns nothing from %s with %j', async (request, body) => {
    const response = await send(new Browser(harness.app), request, body);

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual({ code: 'UNAUTHORIZED', message: 'Unauthorized' });
  });

  it('stays for a stranger who opens a deletion link', async () => {
    const response = await send(new Browser(harness.app), 'GET /delete-user/callback?token=a%00b');

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: 'FAILED_TO_GET_USER_INFO' });
  });

  it.each<[string, string, unknown, number, string]>([
    [
      'the password is too short',
      'POST /reset-password',
      { token: '\0', newPassword: 'short' },
      400,
      'PASSWORD_TOO_SHORT',
    ],
    [
      'the token of the body counts, not the one of the address',
      'POST /reset-password?token=%00',
      { token: 'abc', newPassword: strongPassword },
      400,
      'INVALID_TOKEN',
    ],
    [
      'the email cannot change here',
      'POST /update-user',
      { name: '\0', email: 'grace@example.com' },
      400,
      'EMAIL_CAN_NOT_BE_UPDATED',
    ],
    [
      'nobody may set this field',
      'POST /update-user',
      { name: '\0', twoFactorEnabled: true },
      400,
      'FIELD_NOT_ALLOWED',
    ],
    [
      'the email cannot change here, whatever the name is',
      'POST /update-user',
      { name: null, email: 'grace@example.com' },
      400,
      'EMAIL_CAN_NOT_BE_UPDATED',
    ],
    [
      'nobody may set this field, whatever the name is',
      'POST /update-user',
      { name: null, twoFactorEnabled: true },
      400,
      'FIELD_NOT_ALLOWED',
    ],
    [
      'the password is wrong',
      'POST /delete-user',
      { token: '\0', password: 'not the password at all' },
      400,
      'INVALID_PASSWORD',
    ],
    [
      'the address is of another site',
      'POST /delete-user',
      { token: '\0', callbackURL: 'https://evil.example.net' },
      403,
      'INVALID_CALLBACK_URL',
    ],
    [
      'the passkey is unknown',
      'POST /passkey/update-passkey',
      { id: randomUUID(), name: '\0' },
      404,
      'PASSKEY_NOT_FOUND',
    ],
  ])('stays when another check comes first: %s', async (_check, request, body, status, code) => {
    const response = await send(owner, request, body);

    expect(response.statusCode).toBe(status);
    expect(response.json()).toMatchObject({ code });
  });

  it('stays when a field is missing', async () => {
    const response = await send(owner, 'POST /passkey/update-passkey', { id: '\0' });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ message: expect.stringMatching(/^\[body\.name\] /) });
  });

  it('stays for a request from another site', async () => {
    const response = await send(
      owner,
      'POST /revoke-session',
      { token: '\0' },
      { origin: 'https://evil.example.net' }
    );

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: 'INVALID_ORIGIN' });
  });

  it('stays for a session too old to add a passkey', async () => {
    const stale = new Browser(harness.app);
    await registerVerified(harness, stale, 'stale@example.com');
    await harness.query(
      `update sessions set created_at = now() - interval '2 days'
       where user_id = (select id from users where email = 'stale@example.com')`
    );

    const response = await send(stale, 'POST /passkey/verify-registration', {
      response: {},
      name: '\0',
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: 'SESSION_NOT_FRESH' });
  });

  it.each([
    { name: '', image: '/ada.png' },
    { name: 'Ada', image: null },
  ])('stays for a name and an image that are stored as they come: %j', async (fields) => {
    const response = await send(owner, 'POST /update-user', fields);

    expect(response.statusCode).toBe(200);
    expect(
      await harness.query(`select name, image from users where email = 'ada@example.com'`)
    ).toEqual([fields]);
  });

  it('stays for a request that names no field of the account', async () => {
    const response = await send(owner, 'POST /update-user', {});

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ message: 'No fields to update' });
  });

  it('stays for a zero byte that no route reads', async () => {
    const updated = await send(owner, 'POST /update-user', { name: 'Ada', nickname: '\0' });
    const session = await send(owner, 'GET /get-session?page=%00');

    expect(updated.statusCode).toBe(200);
    expect(session.json()).toMatchObject({ user: { name: 'Ada' } });
  });

  it.each(['name', 'image'])('stays a 422 for a sign-up with one in its %s', async (field) => {
    const response = await send(new Browser(harness.app), 'POST /sign-up/email', {
      email: 'zero@example.com',
      password: strongPassword,
      name: 'Zero',
      [field]: 'a\0b',
    });

    expect(response.statusCode).toBe(422);
    expect(response.json()).toMatchObject({ code: 'FAILED_TO_CREATE_USER' });
  });

  it('stays for a password with a zero byte: it signs up and in, changes and resets', async () => {
    const [first, second, third] = ['one', 'two', 'three'].map(
      (word) => `correct horse\0battery staple ${word}`
    );
    const signIn = (password: string | undefined) =>
      send(new Browser(harness.app), 'POST /sign-in/email', {
        email: 'grace@example.com',
        password,
      });
    const browser = new Browser(harness.app);
    await registerVerified(harness, browser, 'grace@example.com', first);

    const signedIn = await signIn(first);
    const without = await signIn(first?.replace('\0', ''));
    const changed = await send(browser, 'POST /change-password', {
      currentPassword: first,
      newPassword: second,
    });
    await send(browser, 'POST /request-password-reset', { email: 'grace@example.com' });
    await harness.auth.settle();
    const link = harness.outbox.findLast(({ kind }) => kind === 'reset-password');
    const token = new URL(link?.kind === 'reset-password' ? link.url : appUrl).pathname
      .split('/')
      .at(-1);
    const reset = await send(browser, 'POST /reset-password', { token, newPassword: third });
    const again = await signIn(third);

    expect(
      [signedIn, without, changed, reset, again].map((response) => response.statusCode)
    ).toEqual([200, 401, 200, 200, 200]);
  });

  it('stays a 404 while account deletion is off', async () => {
    const withoutDeletion = await startHarness({
      databaseUrl: database.url,
      accountDeletion: false,
    });
    const browser = new Browser(withoutDeletion.app);
    browser.store(owner.cookieHeader().split('; '));

    const asked = await send(browser, 'POST /delete-user', { token: '\0' });
    const opened = await send(browser, 'GET /delete-user/callback?token=a%00b');
    await withoutDeletion.close();

    expect([asked.statusCode, opened.statusCode]).toEqual([404, 404]);
  });
});

describe('a fault of the service itself', () => {
  async function whileFailing(table: string, code: string, work: () => Promise<void>) {
    await harness.query(
      `create function fail() returns boolean language plpgsql immutable as
       $$ begin raise exception 'made by the service' using errcode = '${code}'; end $$`
    );
    await harness.query(`alter table ${table} rename to kept`);
    await harness.query(`create view ${table} as select * from kept where fail()`);
    try {
      await work();
    } finally {
      await harness.query(`drop view ${table}`);
      await harness.query(`alter table kept rename to ${table}`);
      await harness.query('drop function fail');
    }
  }

  it.each<[string, string, string, () => Promise<LightMyRequestResponse>]>([
    [
      'a zero byte that the request does not hold',
      'verifications',
      '22021',
      () => send(owner, 'POST /reset-password', { token: 'abc', newPassword: strongPassword }),
    ],
    [
      'an id that the request does not hold',
      'sessions',
      '22P02',
      () => send(owner, 'GET /get-session'),
    ],
    [
      'something else, beside a zero byte in the request',
      'verifications',
      '42501',
      () =>
        send(owner, 'POST /reset-password', {
          token: 'abc',
          newPassword: strongPassword,
          note: '\0',
        }),
    ],
    [
      'any of them, when the app itself reads the session',
      'sessions',
      '22021',
      () => owner.get('/api/v1/me'),
    ],
  ])('stays a 500 that the log explains: %s', async (_fault, table, code, ask) => {
    let status: number | undefined;

    const errors = await errorsDuring(() =>
      whileFailing(table, code, async () => {
        status = (await ask()).statusCode;
      })
    );

    expect(status).toBe(500);
    expect(errors).toContainEqual(
      expect.objectContaining({
        event: 'auth.library_error',
        error: expect.objectContaining({ message: expect.stringContaining(table) }),
      })
    );
  });

  it('is still found by the check that Better Auth makes of the tables', async () => {
    const context = await harness.auth.betterAuth.$context;

    expect(context.checkSchema).toBeTypeOf('function');
  });
});
