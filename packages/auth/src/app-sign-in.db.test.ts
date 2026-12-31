import { createHash, randomBytes } from 'node:crypto';
import { useTestDatabase } from '@zigordev/test/postgres';
import type { LightMyRequestResponse } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  Browser,
  cookieAttributes,
  type Harness,
  metricValue,
  PhoneApp,
  registerVerified,
  startHarness,
  strongPassword,
} from '../test/harness.ts';
import { type GoogleStandIn, startGoogleStandIn } from './testing.ts';

const database = useTestDatabase();
const session = 'toolkit.session_token';
const backInTheApp = 'template://sign-in';
const grace = { sub: 'google-grace', email: 'grace@example.com', name: 'Grace Hopper' };
let standIn: GoogleStandIn;
let harness: Harness;

function googleOf(google: GoogleStandIn) {
  return {
    AUTH_GOOGLE_CLIENT_ID: google.clientId,
    AUTH_GOOGLE_CLIENT_SECRET: google.clientSecret,
    AUTH_GOOGLE_STAND_IN_URL: google.url,
  };
}

beforeAll(async () => {
  standIn = await startGoogleStandIn();
  harness = await startHarness({
    databaseUrl: database.url,
    methods: ['email', 'google'],
    config: googleOf(standIn),
    appSchemes: ['template'],
  });
});

afterAll(async () => {
  await harness.close();
  await standIn.close();
});

interface Started {
  readonly url: string;
  readonly secret: string;
}

function challengeOf(secret: string): string {
  return createHash('sha256').update(secret).digest('base64url');
}

function start(from: Browser, body: Record<string, unknown> = {}) {
  return from.post('/api/auth/app-sign-in/start', {
    provider: 'google',
    callbackURL: backInTheApp,
    ...body,
  });
}

async function started(from: Browser = new PhoneApp(harness.app)): Promise<Started> {
  return (await start(from)).json() as Started;
}

async function throughGoogle(
  url: string,
  sheet: Browser = new Browser(harness.app)
): Promise<LightMyRequestResponse> {
  const opened = await sheet.visit(url);
  const atGoogle = await fetch(opened.headers.location ?? '', { redirect: 'manual' });
  const back = await sheet.visit(atGoogle.headers.get('location') ?? '');
  await harness.auth.settle();
  return back;
}

function answerOf(back: LightMyRequestResponse, name: 'code' | 'error'): string | null {
  return new URL(back.headers.location ?? '').searchParams.get(name);
}

function codeOf(back: LightMyRequestResponse): string {
  const code = answerOf(back, 'code');
  if (code === null) {
    throw new Error(`no code in ${back.headers.location}`);
  }
  return code;
}

function finish(from: Browser, code: string, secret: string, provider = 'google') {
  return from.post('/api/auth/app-sign-in/finish', { provider, code, secret });
}

async function sessionsOf(email: string): Promise<number> {
  const rows = await harness.query(
    'select s.id from sessions s join users u on u.id = s.user_id where u.email = $1',
    [email]
  );
  return rows.length;
}

async function signIns(outcome: 'success' | 'failure'): Promise<number> {
  const name = 'auth.user.sign_ins';
  return Number(await metricValue(harness.reader, name, { method: 'google', outcome }));
}

describe('a phone app that signs in with Google', () => {
  it('gets an address for the browser and a secret, and the API keeps neither', async () => {
    const kept = await harness.query('select id from verifications');

    const response = await start(new PhoneApp(harness.app));

    expect(response.statusCode).toBe(200);
    expect(response.headers['cache-control']).toBe('no-store');
    const { url, secret } = response.json() as Started;
    const address = new URL(url);
    expect(`${address.origin}${address.pathname}`).toBe(
      'http://localhost:3000/api/auth/app-sign-in/open'
    );
    expect(Object.fromEntries(address.searchParams)).toEqual({
      provider: 'google',
      callbackURL: backInTheApp,
      challenge: challengeOf(secret),
    });
    expect(secret).toMatch(/^[\w-]{43}$/);
    expect(await harness.query('select id from verifications')).toEqual(kept);
  });

  it('sends the browser to Google, with the state cookie in that browser', async () => {
    const { url } = await started();

    const opened = await new Browser(harness.app).visit(url);

    expect(opened.statusCode).toBe(302);
    expect(cookieAttributes(opened, 'toolkit.state')).toContain('HttpOnly');
    const google = new URL(opened.headers.location ?? '');
    expect(google.origin).toBe(standIn.url);
    expect(google.searchParams.get('redirect_uri')).toBe(
      'http://localhost:3000/api/auth/callback/google'
    );
    expect(google.searchParams.get('code_challenge')).toMatch(/^[\w-]{43}$/);
    expect(google.searchParams.get('code_challenge_method')).toBe('S256');
    expect(google.searchParams.get('prompt')).toBe('select_account');
  });

  it('signs a new person in in the app, and gives the browser no session', async () => {
    standIn.signInAs(grace);
    const phone = new PhoneApp(harness.app);
    const successes = await signIns('success');
    const { url, secret } = await started(phone);

    const back = await throughGoogle(url);

    expect(back.statusCode).toBe(302);
    expect(back.headers.location).toMatch(/^template:\/\/sign-in\?code=[\w-]{43}$/);
    expect(back.headers['set-cookie']).toBeUndefined();
    expect(await sessionsOf(grace.email)).toBe(0);
    expect(await signIns('success')).toBe(successes);

    const finished = await finish(phone, codeOf(back), secret);

    expect(finished.statusCode).toBe(200);
    expect(finished.headers['cache-control']).toBe('no-store');
    expect(finished.json()).toEqual({ status: true });
    expect(cookieAttributes(finished, session)).toContain('HttpOnly');
    expect((await phone.get('/api/v1/me')).json()).toMatchObject({ email: grace.email });
    expect(await sessionsOf(grace.email)).toBe(1);
    expect(await signIns('success')).toBe(successes + 1);
    const [person] = await harness.query<{ id: string }>('select id from users where email = $1', [
      grace.email,
    ]);
    const signedIn = { method: 'google', userId: person?.id };
    expect(harness.events('auth.signed_up').at(-1)).toMatchObject(signedIn);
    expect(harness.events('auth.signed_in').at(-1)).toMatchObject(signedIn);
  });

  it('leaves the browser signed in as it was', async () => {
    const ada = { email: 'ada@example.com', password: strongPassword };
    await registerVerified(harness, new Browser(harness.app), ada.email);
    const sheet = new Browser(harness.app);
    await sheet.post('/api/auth/sign-in/email', ada);
    standIn.signInAs(grace);
    const phone = new PhoneApp(harness.app);
    const { url, secret } = await started(phone);

    await finish(phone, codeOf(await throughGoogle(url, sheet)), secret);

    expect((await sheet.get('/api/v1/me')).json()).toMatchObject({ email: ada.email });
    expect((await phone.get('/api/v1/me')).json()).toMatchObject({ email: grace.email });
  });

  it('takes a code once', async () => {
    standIn.signInAs(grace);
    const { url, secret } = await started();
    const code = codeOf(await throughGoogle(url));
    const first = await finish(new PhoneApp(harness.app), code, secret);
    const failures = await signIns('failure');

    const again = await finish(new PhoneApp(harness.app), code, secret);

    expect(first.statusCode).toBe(200);
    expect(again.statusCode).toBe(401);
    expect(again.json()).toMatchObject({ code: 'INVALID_GRANT' });
    expect(again.headers['set-cookie']).toBeUndefined();
    expect(await signIns('failure')).toBe(failures + 1);
    expect(harness.events('auth.sign_in_failed').at(-1)).toMatchObject({
      method: 'google',
      reason: 'invalid_grant',
    });
  });

  it('refuses a code from an app that does not know the secret, and then for good', async () => {
    standIn.signInAs(grace);
    const { url, secret } = await started();
    const code = codeOf(await throughGoogle(url));
    const guess = randomBytes(32).toString('base64url');

    const stolen = await finish(new PhoneApp(harness.app), code, guess);
    const late = await finish(new PhoneApp(harness.app), code, secret);

    expect(stolen.statusCode).toBe(401);
    expect(stolen.headers['set-cookie']).toBeUndefined();
    expect(late.statusCode).toBe(401);
  });

  it('refuses a code under the name of another provider', async () => {
    standIn.signInAs(grace);
    const { url, secret } = await started();
    const code = codeOf(await throughGoogle(url));

    const response = await finish(new PhoneApp(harness.app), code, secret, 'apple');

    expect(response.statusCode).toBe(401);
  });

  it('refuses a code after two minutes', async () => {
    const twoMinutes = 2 * 60 * 1000;
    standIn.signInAs(grace);
    const { url, secret } = await started();
    const before = Date.now();
    const code = codeOf(await throughGoogle(url));
    const after = Date.now();
    const [kept] = await harness.query<{ id: string; expires_at: Date }>(
      `select id, expires_at from verifications
       where value like '%"userId"%' order by created_at desc limit 1`
    );
    await harness.query('update verifications set expires_at = $2 where id = $1', [
      kept?.id,
      new Date(before),
    ]);

    const response = await finish(new PhoneApp(harness.app), code, secret);

    expect(kept?.expires_at.getTime()).toBeGreaterThanOrEqual(before + twoMinutes);
    expect(kept?.expires_at.getTime()).toBeLessThanOrEqual(after + twoMinutes);
    expect(response.statusCode).toBe(401);
  });

  it('refuses a code whose person deleted the account meanwhile', async () => {
    standIn.signInAs({ sub: 'google-mary', email: 'mary@example.com', name: 'Mary Jackson' });
    const { url, secret } = await started();
    const code = codeOf(await throughGoogle(url));
    await harness.query('delete from users where email = $1', ['mary@example.com']);

    const response = await finish(new PhoneApp(harness.app), code, secret);

    expect(response.statusCode).toBe(401);
  });

  it('tells the app when the person says no at Google', async () => {
    standIn.denyNext();
    const { url } = await started();

    const back = await throughGoogle(url);

    expect(back.headers.location).toMatch(/^template:\/\/sign-in\?/);
    expect(answerOf(back, 'error')).toBe('access_denied');
    expect(answerOf(back, 'code')).toBeNull();
    expect(cookieAttributes(back, session)).toBeNull();
    expect(harness.events('auth.sign_in_failed').at(-1)).toMatchObject({
      method: 'google',
      reason: 'access_denied',
    });
  });

  it('tells the app when Google meets a password account that nobody confirmed', async () => {
    const email = 'victim@example.com';
    await new Browser(harness.app).post('/api/auth/sign-up/email', {
      email,
      password: strongPassword,
      name: 'Squatter',
    });
    await harness.auth.settle();
    standIn.signInAs({ sub: 'google-victim', email, name: 'Real Owner' });
    const { url } = await started();

    const back = await throughGoogle(url);

    expect(answerOf(back, 'error')).toBe('account_not_linked');
    expect(answerOf(back, 'code')).toBeNull();
  });

  it('gives no code to a browser that did not open the address itself', async () => {
    standIn.signInAs(grace);
    const { url } = await started();
    const opened = await new Browser(harness.app).visit(url);
    const atGoogle = await fetch(opened.headers.location ?? '', { redirect: 'manual' });

    const back = await new Browser(harness.app).visit(atGoogle.headers.get('location') ?? '');

    expect(answerOf(back, 'error')).toBe('state_mismatch');
    expect(answerOf(back, 'code')).toBeNull();
  });

  it('leaves the sign-in of the web as it is, whatever a page asks for', async () => {
    standIn.signInAs(grace);
    const browser = new Browser(harness.app);
    const appSignIn = { provider: 'google', challenge: challengeOf('mine') };
    const asked = await browser.post('/api/auth/sign-in/social', {
      provider: 'google',
      callbackURL: '/dashboard',
      additionalData: { appSignIn, serverContext: { appSignIn } },
    });
    const atGoogle = await fetch((asked.json() as { url: string }).url, { redirect: 'manual' });

    const back = await browser.visit(atGoogle.headers.get('location') ?? '');

    expect(back.headers.location).toBe('/dashboard');
    expect((await browser.get('/api/v1/me')).json()).toMatchObject({ email: grace.email });
  });

  it.each(['https://evil.example', '/dashboard', 'stranger://sign-in', 'template:', ''])(
    'never leads to an address that is not of the app: "%s"',
    async (callbackURL) => {
      const query = new URLSearchParams({
        provider: 'google',
        callbackURL,
        challenge: challengeOf('mine'),
      });

      const asked = await start(new PhoneApp(harness.app), { callbackURL });
      const opened = await new Browser(harness.app).get(
        `/api/auth/app-sign-in/open?${query.toString()}`
      );

      expect([400, 403]).toContain(asked.statusCode);
      expect(opened.statusCode).toBe(400);
      expect(opened.headers.location).toBeUndefined();
    }
  );

  it('knows no provider but its own', async () => {
    const { url } = await started();

    const asked = await start(new PhoneApp(harness.app), { provider: 'apple' });
    const opened = await new Browser(harness.app).visit(url.replace('google', 'apple'));

    for (const response of [asked, opened]) {
      expect(response.statusCode).toBe(404);
      expect(response.json()).toMatchObject({ code: 'PROVIDER_NOT_FOUND' });
    }
  });

  it('answers the app alone, and no page of the web', async () => {
    standIn.signInAs(grace);
    const { url, secret } = await started();
    const code = codeOf(await throughGoogle(url));

    const asked = await start(new Browser(harness.app));
    const finished = await finish(new Browser(harness.app), code, secret);

    for (const response of [asked, finished]) {
      expect(response.statusCode).toBe(403);
      expect(response.json()).toMatchObject({ code: 'INVALID_ORIGIN' });
      expect(response.headers['set-cookie']).toBeUndefined();
    }
  });

  it('writes no code and no secret in its logs or its tables', async () => {
    standIn.signInAs(grace);
    const { url, secret } = await started();
    const code = codeOf(await throughGoogle(url));
    const rows = JSON.stringify(await harness.query('select * from verifications'));
    await finish(new PhoneApp(harness.app), code, secret);
    await finish(new PhoneApp(harness.app), code, secret);

    for (const written of [rows, JSON.stringify(harness.logs)]) {
      expect(written).toContain('google');
      expect(written).not.toContain(code);
      expect(written).not.toContain(secret);
    }
  });

  it('answers three times in ten seconds, like every sign-in', async () => {
    const phone = new PhoneApp(harness.app);
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 4; attempt += 1) {
      statuses.push((await start(phone)).statusCode);
    }

    expect(statuses).toEqual([200, 200, 200, 429]);
  });
});

describe('an API that has no such way in', () => {
  it.each([
    { without: 'a phone app', methods: ['email', 'google'] as const, schemes: {} },
    { without: 'Google', methods: ['email'] as const, schemes: { appSchemes: ['template'] } },
  ])('answers 404 without $without', async ({ methods, schemes }) => {
    const other = await startHarness({
      databaseUrl: database.url,
      methods,
      config: googleOf(standIn),
      ...schemes,
    });
    try {
      const asked = await start(new PhoneApp(other.app));
      const finished = await finish(new PhoneApp(other.app), 'code', 'secret');

      expect(asked.statusCode).toBe(404);
      expect(finished.statusCode).toBe(404);
    } finally {
      await other.close();
    }
  });
});
