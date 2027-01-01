import { useTestDatabase } from '@zigordev/test/postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  Browser,
  type Harness,
  registerVerified,
  startHarness,
  strongPassword,
} from '../test/harness.ts';
import { createNextAuth } from './next.ts';
import { type GoogleStandIn, startGoogleStandIn } from './testing.ts';

const database = useTestDatabase();
const email = 'ada@example.com';
const given = '/\u65e5\u672c?q=\u00f1#\u{1f600}';
const written = '/%E6%97%A5%E6%9C%AC?q=%C3%B1#%F0%9F%98%80';
const withHalf = '/a\ud83db';
let harness: Harness;
let standIn: GoogleStandIn;

beforeAll(async () => {
  standIn = await startGoogleStandIn();
  harness = await startHarness({
    databaseUrl: database.url,
    methods: ['email', 'google'],
    appSchemes: ['template'],
    config: {
      AUTH_GOOGLE_CLIENT_ID: standIn.clientId,
      AUTH_GOOGLE_CLIENT_SECRET: standIn.clientSecret,
      AUTH_GOOGLE_STAND_IN_URL: standIn.url,
    },
  });
  await registerVerified(harness, new Browser(harness.app), email);
});

afterAll(async () => {
  await harness.close();
  await standIn.close();
});

function post(browser: Browser, route: string, body: Record<string, unknown>) {
  return browser.post(`/api/auth${route}`, body);
}

async function followLink(browser: Browser, kind: string, to: string) {
  await harness.auth.settle();
  const message = harness.outbox.findLast((sent) => sent.kind === kind && sent.to === to);
  if (message === undefined || !('url' in message)) {
    throw new Error(`no ${kind} email for ${to}`);
  }
  return browser.visit(message.url);
}

async function throughGoogle(browser: Browser, addresses: Record<string, unknown>) {
  const start = await post(browser, '/sign-in/social', { provider: 'google', ...addresses });
  const atGoogle = await fetch((start.json() as { url: string }).url, { redirect: 'manual' });
  return browser.visit(atGoogle.headers.get('location') ?? '');
}

async function emailOf(browser: Browser): Promise<unknown> {
  return ((await browser.get('/api/v1/me')).json() as { email?: string }).email;
}

async function sessionsOf(address: string): Promise<unknown[]> {
  return harness.query(
    'select id from sessions where user_id = (select id from users where email = $1)',
    [address]
  );
}

describe('an address to go back to, with characters that a header cannot hold', () => {
  it.each([
    [given, written],
    ['http://localhost:3000/\u65e5', 'http://localhost:3000/%E6%97%A5'],
    ['template://\u65e5', 'template://%E6%97%A5'],
    ['/\u00f1and\u00fa', '/%C3%B1and%C3%BA'],
    [withHalf, '/a%EF%BF%BDb'],
    ['http://localhost:3000/a\u0001b\0\n\u007f', 'http://localhost:3000/a%01b%00%7F'],
  ])('signs in, and is answered as a browser writes it: %j', async (callbackURL, address) => {
    const browser = new Browser(harness.app);
    const before = await sessionsOf(email);

    const response = await post(browser, '/sign-in/email', {
      email,
      password: strongPassword,
      callbackURL,
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers.location).toBe(address);
    expect(response.json()).toMatchObject({ redirect: true, url: address });
    expect(await emailOf(browser)).toBe(email);
    expect(await sessionsOf(email)).toHaveLength(before.length + 1);
  });

  it('is where the link in the email of a sign-up leads, signed in', async () => {
    const browser = new Browser(harness.app);
    const to = 'grace@example.com';
    await post(browser, '/sign-up/email', {
      email: to,
      password: strongPassword,
      name: 'Grace',
      callbackURL: given,
    });

    const response = await followLink(browser, 'verify-email', to);

    expect([response.statusCode, response.headers.location]).toEqual([302, written]);
    expect(await emailOf(browser)).toBe(to);
  });

  it.each([
    [given, written],
    ['http://localhost:3000/\u0001a', 'http://localhost:3000/%01a'],
  ])(
    'is where a link leads that holds the address as it was sent: %j',
    async (callbackURL, address) => {
      const browser = new Browser(harness.app);
      const to = `edsger-${address.length}@example.com`;
      await post(browser, '/sign-up/email', {
        email: to,
        password: strongPassword,
        name: 'Edsger',
      });
      await harness.auth.settle();
      const message = harness.outbox.findLast((sent) => sent.to === to);
      const link = new URL(message !== undefined && 'url' in message ? message.url : '');
      link.searchParams.set('callbackURL', callbackURL);

      const response = await browser.visit(link.toString());

      expect([response.statusCode, response.headers.location]).toEqual([302, address]);
      expect(await emailOf(browser)).toBe(to);
    }
  );

  it.each([
    ['anybody', { callbackURL: given }],
    ['a new person', { callbackURL: '/ok', newUserCallbackURL: given }],
  ])('is where the return from Google leads %s, signed in', async (person, addresses) => {
    const browser = new Browser(harness.app);
    const to = `${person.replaceAll(' ', '-')}@example.com`;
    standIn.signInAs({ sub: person, email: to, name: 'Barbara' });

    const response = await throughGoogle(browser, addresses);

    expect([response.statusCode, response.headers.location]).toEqual([302, written]);
    expect(await emailOf(browser)).toBe(to);
  });

  it('is where the link for a new password leads', async () => {
    await post(new Browser(harness.app), '/request-password-reset', { email, redirectTo: given });

    const response = await followLink(new Browser(harness.app), 'reset-password', email);

    const { origin, pathname, hash, searchParams } = new URL(response.headers.location ?? '');
    expect(response.statusCode).toBe(302);
    expect(`${pathname}?q=${searchParams.get('q')}${hash}`).toBe(
      '/%E6%97%A5%E6%9C%AC?q=\u00f1#%F0%9F%98%80'
    );
    expect([origin, searchParams.has('token')]).toEqual(['http://localhost:3000', true]);
  });

  it('is where the link that deletes an account leads', async () => {
    const browser = new Browser(harness.app);
    const to = 'alan@example.com';
    await registerVerified(harness, browser, to);
    await post(browser, '/delete-user', { callbackURL: given });

    const response = await followLink(browser, 'delete-account', to);

    expect([response.statusCode, response.headers.location]).toEqual([302, written]);
    expect(await harness.query('select id from users where email = $1', [to])).toEqual([]);
  });

  it('is answered in the same way when Next.js runs sign-in itself', async () => {
    const { handlers } = createNextAuth({ auth: harness.auth });

    const response = await handlers.POST(
      new Request('http://localhost:3000/api/auth/sign-in/email', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'http://localhost:3000' },
        body: JSON.stringify({ email, password: strongPassword, callbackURL: given }),
      })
    );

    expect([response.status, response.headers.get('location')]).toEqual([200, written]);
  });
});

describe('half an emoji in an address to go back to', () => {
  it('tells nobody whether an email address has an account', async () => {
    const waiting = 'waiting@example.com';
    const signUp = (to: string) => ({ email: to, password: strongPassword, name: 'New' });
    await post(new Browser(harness.app), '/sign-up/email', signUp(waiting));
    const stranger = (route: string, body: Record<string, unknown>) =>
      post(new Browser(harness.app), route, body);

    const answers = await Promise.all([
      stranger('/request-password-reset', { email, redirectTo: withHalf }),
      stranger('/request-password-reset', { email: 'nobody@example.com', redirectTo: withHalf }),
      stranger('/send-verification-email', { email: waiting, callbackURL: withHalf }),
      stranger('/send-verification-email', { email: 'nobody@example.com', callbackURL: withHalf }),
      stranger('/sign-up/email', { ...signUp(email), callbackURL: withHalf }),
      stranger('/sign-up/email', { ...signUp('new@example.com'), callbackURL: withHalf }),
    ]);

    const [known, unknown, unconfirmed, missing, taken, free] = answers;
    expect(answers.map(({ statusCode }) => statusCode)).toEqual([200, 200, 200, 200, 200, 200]);
    expect(known?.body).toBe(unknown?.body);
    expect(unconfirmed?.body).toBe(missing?.body);
    expect(Object.keys(taken?.json() as object)).toEqual(Object.keys(free?.json() as object));
  });

  it('still lets a person who has not confirmed the email ask for its link', async () => {
    const browser = new Browser(harness.app);
    const to = 'unconfirmed@example.com';
    await post(browser, '/sign-up/email', {
      email: to,
      password: strongPassword,
      name: 'Une',
      callbackURL: withHalf,
    });
    const signIn = { email: to, password: strongPassword, callbackURL: withHalf };

    const refused = await post(browser, '/sign-in/email', signIn);
    const confirmed = await followLink(browser, 'verify-email', to);

    expect(refused.statusCode).toBe(403);
    expect(refused.json()).toMatchObject({ code: 'EMAIL_NOT_VERIFIED' });
    expect([confirmed.statusCode, confirmed.headers.location]).toEqual([302, '/a%EF%BF%BDb']);
  });
});

describe('the address for an error, which Better Auth writes itself', () => {
  it.each([
    [given, '/%E6%97%A5%E6%9C%AC?q=%C3%B1&error=access_denied#%F0%9F%98%80'],
    [withHalf, '/a%EF%BF%BDb?error=access_denied'],
  ])('has the same form when Google refuses: %j', async (errorCallbackURL, address) => {
    standIn.denyNext();

    const response = await throughGoogle(new Browser(harness.app), {
      callbackURL: '/ok',
      errorCallbackURL,
    });

    expect([response.statusCode, response.headers.location]).toEqual([302, address]);
  });
});

describe('every other address', () => {
  it.each([
    '/ok?a=1#b',
    '/%E6%97%A5?next=%2Fa',
    "/a b|c'd(e)[f]{g}~",
    'template://sign-in',
    'http://localhost:3000/ok',
  ])('is answered as it came: %s', async (callbackURL) => {
    const response = await post(new Browser(harness.app), '/sign-in/email', {
      email,
      password: strongPassword,
      callbackURL,
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers.location).toBe(callbackURL);
    expect(response.json()).toMatchObject({ url: callbackURL });
  });

  it.each([
    'https://evil.example/\u65e5',
    '//evil.example/\u65e5',
    '/\\evil.example/\u65e5',
    '/%2Fevil.example/\u65e5',
    '\u65e5\u672c',
    '/a\u0085b',
    '/a\u0001b',
    'template://a\u0001b',
    'https://evil.example/\u0001',
  ])('of another site or with a control character is still refused: %j', async (callbackURL) => {
    const asked = await post(new Browser(harness.app), '/sign-in/email', {
      email,
      password: strongPassword,
      callbackURL,
    });
    const opened = await new Browser(harness.app).get(
      `/api/auth/verify-email?token=abc&callbackURL=${encodeURIComponent(callbackURL)}`
    );

    expect([asked.statusCode, opened.statusCode]).toEqual([403, 403]);
    expect(asked.json()).toMatchObject({ code: 'INVALID_CALLBACK_URL' });
    expect(opened.json()).toMatchObject({ code: 'INVALID_CALLBACK_URL' });
  });

  it('that is no text still gets the answer of Better Auth', async () => {
    const twice = 'callbackURL=%2Fa&callbackURL=%2F%E6%97%A5';

    const asked = await post(new Browser(harness.app), '/sign-in/email', {
      email,
      password: strongPassword,
      callbackURL: ['/\u65e5'],
    });
    const opened = await new Browser(harness.app).get(`/api/auth/verify-email?token=abc&${twice}`);

    expect([asked.statusCode, opened.statusCode]).toEqual([400, 400]);
    expect(asked.json()).toEqual({ message: 'Invalid callbackURL: expected a string' });
    expect(opened.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });
});
