import { useTestDatabase } from '@zigordev/test/postgres';
import type { LightMyRequestResponse } from 'fastify';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  Browser,
  type Harness,
  metricPoints,
  metricValue,
  PhoneApp,
  registerVerified,
  startHarness,
  strongPassword,
} from '../test/harness.ts';
import type { LinkEmailKind } from './emails.ts';

const database = useTestDatabase();
const session = 'toolkit.session_token';
const newPassword = 'a brand new passphrase for ada';
const minute = 60 * 1000;
const hour = 60 * minute;
let harness: Harness;

beforeAll(async () => {
  harness = await startHarness({ databaseUrl: database.url, appSchemes: ['template'] });
});

afterEach(() => {
  vi.useRealTimers();
});

afterAll(async () => {
  await harness.close();
});

async function emailTo(to: string, kind: LinkEmailKind, from = harness) {
  await from.auth.settle();
  const email = from.outbox.findLast((sent) => sent.to === to);
  if (email?.kind !== kind) {
    throw new Error(`the last email to ${to} is ${email?.kind}, not ${kind}`);
  }
  return email;
}

async function codeTo(to: string, kind: LinkEmailKind): Promise<string> {
  const { code } = await emailTo(to, kind);
  if (code === undefined) {
    throw new Error(`the last email to ${to} has no code`);
  }
  return code;
}

function signUp(from: Browser, email: string) {
  return from.post('/api/auth/sign-up/email', {
    email,
    password: strongPassword,
    name: 'Ada Lovelace',
  });
}

function askForReset(from: Browser, email: string) {
  return from.post('/api/auth/request-password-reset', { email, redirectTo: '/reset-password' });
}

function redeem(
  from: Browser,
  kind: LinkEmailKind,
  email: string,
  code: string,
  password = strongPassword
) {
  const body = { kind, email, code, ...(kind === 'verify-email' ? { password } : {}) };
  return from.post('/api/auth/emailed-code/redeem', body);
}

function tokenOf(response: LightMyRequestResponse): string {
  const { token } = response.json() as { token?: string };
  if (token === undefined) {
    throw new Error(`no token in ${response.body}`);
  }
  return token;
}

function notThis(code: string, step = 1): string {
  return String((Number(code) + step) % 1_000_000).padStart(6, '0');
}

async function guess(times: number, kind: LinkEmailKind, email: string, code: string) {
  const answers: LightMyRequestResponse[] = [];
  for (let step = 1; step <= times; step += 1) {
    answers.push(await redeem(new PhoneApp(harness.app), kind, email, notThis(code, step)));
  }
  return answers;
}

async function account(email: string): Promise<PhoneApp> {
  await registerVerified(harness, new Browser(harness.app), email);
  const phone = new PhoneApp(harness.app);
  await phone.post('/api/auth/sign-in/email', { email, password: strongPassword });
  return phone;
}

async function resetCode(email: string): Promise<string> {
  await askForReset(new PhoneApp(harness.app), email);
  return codeTo(email, 'reset-password');
}

async function newestRow(of: 'code' | 'try') {
  const [row] = await harness.query<{ identifier: string; expires_at: Date }>(
    `select identifier, expires_at from verifications
     where (value = 'tried') = $1 order by created_at desc, expires_at desc limit 1`,
    [of === 'try']
  );
  if (row === undefined) {
    throw new Error(`no row of a ${of} in the table`);
  }
  return { name: row.identifier, endsAt: row.expires_at.getTime() };
}

function goBack(minutes: number): void {
  vi.useRealTimers();
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() - minutes * minute });
}

async function endNow(name: string): Promise<void> {
  await harness.query(
    "update verifications set expires_at = now() - interval '1 minute' where identifier = $1",
    [name]
  );
}

async function checks(kind: LinkEmailKind, outcome: 'success' | 'failure'): Promise<number> {
  return Number(await metricValue(harness.reader, 'auth.emailed_code.checks', { kind, outcome }));
}

describe('the email that a phone app asks for', () => {
  it('brings a code of six digits beside the link, and the web gets the link alone', async () => {
    await signUp(new PhoneApp(harness.app), 'phone@example.com');
    await signUp(new Browser(harness.app), 'web@example.com');

    const toPhone = await emailTo('phone@example.com', 'verify-email');
    const toWeb = await emailTo('web@example.com', 'verify-email');

    expect(toPhone.code).toMatch(/^\d{6}$/);
    expect(toPhone.url).toContain('/api/auth/verify-email?token=');
    expect(toWeb).not.toHaveProperty('code');
  });

  it('brings the same code while it is good, so an older email works as well', async () => {
    const email = 'twice@example.com';
    await signUp(new PhoneApp(harness.app), email);
    const first = await emailTo(email, 'verify-email');

    await new PhoneApp(harness.app).post('/api/auth/send-verification-email', { email });
    const second = await emailTo(email, 'verify-email');

    expect(second).not.toBe(first);
    expect(second.code).toBe(first.code);
  });

  it('brings another code once the hour is over', async () => {
    const email = 'hour@example.com';
    await account(email);
    const askedAt = Date.now();
    const first = await resetCode(email);
    const sentBy = Date.now();
    const { name, endsAt } = await newestRow('code');
    await endNow(name);

    const next = await resetCode(email);
    const same = await resetCode(email);

    expect(endsAt).toBeGreaterThanOrEqual(askedAt + hour);
    expect(endsAt).toBeLessThanOrEqual(sentBy + hour);
    expect(next).not.toBe(first);
    expect(same).toBe(next);
  });

  it('brings another code once the first one is an hour old, however often somebody asks', async () => {
    const email = 'again@example.com';
    await account(email);

    goBack(100);
    const first = await resetCode(email);
    goBack(50);
    const second = await resetCode(email);
    vi.useRealTimers();
    const third = await resetCode(email);
    const late = await redeem(new PhoneApp(harness.app), 'reset-password', email, first);
    const right = await redeem(new PhoneApp(harness.app), 'reset-password', email, third);

    expect(second).toBe(first);
    expect(third).not.toBe(first);
    expect(late.statusCode).toBe(400);
    expect(right.statusCode).toBe(200);
  });

  it('brings another code when the last one cannot be read', async () => {
    const email = 'unreadable@example.com';
    await account(email);
    const first = await resetCode(email);
    await harness.query("update verifications set value = 'unreadable' where identifier = $1", [
      (await newestRow('code')).name,
    ]);

    const refused = await redeem(new PhoneApp(harness.app), 'reset-password', email, first);
    const next = await resetCode(email);
    const right = await redeem(new PhoneApp(harness.app), 'reset-password', email, next);

    expect(refused.json()).toMatchObject({ code: 'INVALID_CODE' });
    expect(right.statusCode).toBe(200);
  });

  it('brings a code that is refused once the hour is over', async () => {
    const email = 'late@example.com';
    await account(email);
    const code = await resetCode(email);
    await endNow((await newestRow('code')).name);

    const late = await redeem(new PhoneApp(harness.app), 'reset-password', email, code);

    expect(late.statusCode).toBe(400);
    expect(late.json()).toMatchObject({ code: 'INVALID_CODE' });
  });
});

describe('a code that confirms an email address', () => {
  it('signs the person in in the app, and works once', async () => {
    const email = 'ada@example.com';
    const phone = new PhoneApp(harness.app);
    await signUp(phone, 'Ada@Example.com');
    const code = await codeTo(email, 'verify-email');
    const successes = await checks('verify-email', 'success');

    const redeemed = await redeem(phone, 'verify-email', 'Ada@Example.com', code);

    expect(redeemed.statusCode).toBe(200);
    expect(redeemed.headers['cache-control']).toBe('no-store');
    expect(redeemed.headers['set-cookie']).toBeUndefined();
    expect(await checks('verify-email', 'success')).toBe(successes + 1);

    const again = await redeem(phone, 'verify-email', email, code);
    expect(again.statusCode).toBe(400);
    expect(again.json()).toMatchObject({ code: 'INVALID_CODE' });

    const query = new URLSearchParams({ token: tokenOf(redeemed) });
    const verified = await phone.get(`/api/auth/verify-email?${query}`);
    expect(verified.statusCode).toBe(200);
    const me = (await phone.get('/api/v1/me')).json() as { id: string };
    expect(me).toMatchObject({ email });
    expect(harness.events('auth.email_verified').at(-1)).toMatchObject({ userId: me.id });
    expect(harness.events('auth.signed_in').at(-1)).toMatchObject({
      method: 'email',
      userId: me.id,
    });
  });

  it('signs nobody in once the address is confirmed', async () => {
    const email = 'confirmed@example.com';
    await signUp(new PhoneApp(harness.app), email);
    const { code = '', url } = await emailTo(email, 'verify-email');
    await new Browser(harness.app).visit(url);
    const stranger = new PhoneApp(harness.app);

    const redeemed = await redeem(stranger, 'verify-email', email, code);
    const query = new URLSearchParams({ token: tokenOf(redeemed) });
    await stranger.get(`/api/auth/verify-email?${query}`);

    expect(stranger.cookie(session)).toBeUndefined();
    expect((await stranger.get('/api/v1/me')).statusCode).toBe(401);
  });

  it('confirms no account that a stranger began with the address of the person', async () => {
    const email = 'early@example.com';
    const signIn = { email, password: 'the password of a stranger' };
    const stranger = new PhoneApp(harness.app);
    await stranger.post('/api/auth/sign-up/email', { ...signIn, name: 'Mallory' });
    const code = await codeTo(email, 'verify-email');
    const phone = new PhoneApp(harness.app);
    await signUp(phone, email);

    const refused = await redeem(phone, 'verify-email', email, code);

    expect(refused.statusCode).toBe(401);
    expect(refused.json()).toMatchObject({ code: 'INVALID_EMAIL_OR_PASSWORD' });
    expect(harness.events('auth.emailed_code_refused').at(-1)).toMatchObject({
      kind: 'verify-email',
      reason: 'invalid_email_or_password',
    });
    expect((await stranger.post('/api/auth/sign-in/email', signIn)).json()).toMatchObject({
      code: 'EMAIL_NOT_VERIFIED',
    });

    const token = tokenOf(await redeem(phone, 'reset-password', email, await resetCode(email)));
    await phone.post('/api/auth/reset-password', { token, newPassword });
    const own = await redeem(phone, 'verify-email', email, code, newPassword);
    const query = new URLSearchParams({ token: tokenOf(own) });
    await phone.get(`/api/auth/verify-email?${query}`);

    expect((await phone.get('/api/v1/me')).json()).toMatchObject({ email });
    expect((await stranger.post('/api/auth/sign-in/email', signIn)).statusCode).toBe(401);
  });

  it('comes again when somebody signs in before confirming', async () => {
    const email = 'unconfirmed@example.com';
    await signUp(new PhoneApp(harness.app), email);
    const first = await codeTo(email, 'verify-email');
    const sent = harness.outbox.length;

    const refused = await new PhoneApp(harness.app).post('/api/auth/sign-in/email', {
      email,
      password: strongPassword,
    });

    expect(refused.json()).toMatchObject({ code: 'EMAIL_NOT_VERIFIED' });
    expect(await codeTo(email, 'verify-email')).toBe(first);
    expect(harness.outbox.length).toBe(sent + 1);
  });

  it('is not sent for an address that has an account, and the answer is the same', async () => {
    const email = 'taken@example.com';
    await account(email);

    const known = await signUp(new PhoneApp(harness.app), email);
    const unknown = await signUp(new PhoneApp(harness.app), 'free@example.com');
    await harness.auth.settle();

    expect(known.statusCode).toBe(unknown.statusCode);
    expect(harness.outbox.findLast(({ to }) => to === email)).toMatchObject({
      kind: 'account-exists',
    });
    expect(harness.outbox.findLast(({ to }) => to === email)).not.toHaveProperty('code');
  });
});

describe('a code for a new password', () => {
  it('sets the password with the token it stands for, and ends every session', async () => {
    const email = 'grace@example.com';
    const signedIn = await account(email);
    const code = await resetCode(email);
    const phone = new PhoneApp(harness.app);

    const token = tokenOf(await redeem(phone, 'reset-password', email, code));
    const short = await phone.post('/api/auth/reset-password', { newPassword: 'short', token });
    const reset = await phone.post('/api/auth/reset-password', { newPassword, token });

    expect(short.json()).toMatchObject({ code: 'PASSWORD_TOO_SHORT' });
    expect(reset.statusCode).toBe(200);
    expect((await signedIn.get('/api/v1/me')).statusCode).toBe(401);
    const statuses = [strongPassword, newPassword].map(
      async (password) =>
        (await new PhoneApp(harness.app).post('/api/auth/sign-in/email', { email, password }))
          .statusCode
    );
    expect(await Promise.all(statuses)).toEqual([401, 200]);
  });

  it('works for one of two phones that bring it at the same moment', async () => {
    const email = 'race@example.com';
    await account(email);
    const code = await resetCode(email);

    const answers = await Promise.all(
      [new PhoneApp(harness.app), new PhoneApp(harness.app)].map((phone) =>
        redeem(phone, 'reset-password', email, code)
      )
    );

    expect(answers.map(({ statusCode }) => statusCode).sort()).toEqual([200, 400]);
  });

  it('is good for its own purpose and its own address alone', async () => {
    const email = 'purpose@example.com';
    const other = 'other.purpose@example.com';
    await account(email);
    await account(other);
    const code = await resetCode(email);

    const asVerification = await redeem(new PhoneApp(harness.app), 'verify-email', email, code);
    const forOther = await redeem(new PhoneApp(harness.app), 'reset-password', other, code);

    expect(asVerification.statusCode).toBe(400);
    expect(forOther.statusCode).toBe(400);
  });
});

describe('a code to delete an account', () => {
  it('deletes it for the person who is signed in to it', async () => {
    const email = 'leaving@example.com';
    const phone = await account(email);
    await phone.post('/api/auth/delete-user', {});
    const code = await codeTo(email, 'delete-account');

    const token = tokenOf(await redeem(phone, 'delete-account', email, code));
    const deleted = await phone.post('/api/auth/delete-user', { token });

    expect(deleted.statusCode).toBe(200);
    expect(phone.cookie(session)).toBeUndefined();
    expect(await harness.query('select id from users where email = $1', [email])).toEqual([]);
    expect(harness.events('auth.account_deleted')).toHaveLength(1);
  });

  it('takes every address that Google may give, also one that a sign-up would refuse', async () => {
    const phone = await account('plain@example.com');
    const email = 'ada&co@example.com';
    await harness.query('update users set email = $1 where email = $2', [
      email,
      'plain@example.com',
    ]);
    await phone.post('/api/auth/delete-user', {});

    const answer = await redeem(
      phone,
      'delete-account',
      email,
      await codeTo(email, 'delete-account')
    );

    expect(answer.statusCode).toBe(200);
  });

  it('refuses everybody else, and their tries do not count', async () => {
    const email = 'staying@example.com';
    const phone = await account(email);
    const mallory = await account('mallory@example.com');
    await phone.post('/api/auth/delete-user', {});
    const code = await codeTo(email, 'delete-account');

    const strangers = await guess(11, 'delete-account', email, code);
    const other = await redeem(mallory, 'delete-account', email, code);
    const owner = await redeem(phone, 'delete-account', email, code);

    for (const response of [...strangers, other]) {
      expect(response.statusCode).toBe(401);
      expect(response.json()).toMatchObject({ code: 'UNAUTHORIZED' });
    }
    expect(owner.statusCode).toBe(200);
  });
});

describe('guessing a code', () => {
  it('ends after ten wrong ones in a day, for the right code too', async () => {
    const email = 'guessed@example.com';
    await account(email);
    const code = await resetCode(email);
    const failures = await checks('reset-password', 'failure');

    const wrong = await guess(10, 'reset-password', email, code);
    const right = await redeem(new PhoneApp(harness.app), 'reset-password', email, code);

    for (const response of wrong) {
      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ code: 'INVALID_CODE' });
    }
    expect(right.statusCode).toBe(429);
    expect(right.json()).toMatchObject({ code: 'TOO_MANY_ATTEMPTS' });
    expect(await checks('reset-password', 'failure')).toBe(failures + 11);
    expect(harness.events('auth.emailed_code_refused').slice(-2)).toEqual([
      expect.objectContaining({ level: 'warn', kind: 'reset-password', reason: 'invalid_code' }),
      expect.objectContaining({ kind: 'reset-password', reason: 'too_many_attempts' }),
    ]);
  });

  it('leaves the link, which nobody can guess, until the day is over', async () => {
    const email = 'locked@example.com';
    await account(email);
    const startedAt = Date.now();
    await guess(10, 'reset-password', email, await resetCode(email));
    const lockedBy = Date.now();

    await askForReset(new PhoneApp(harness.app), email);
    const locked = await emailTo(email, 'reset-password');
    const landing = await new Browser(harness.app).visit(locked.url);
    const { name, endsAt } = await newestRow('try');
    await endNow(name);
    const code = await resetCode(email);
    const free = await redeem(new PhoneApp(harness.app), 'reset-password', email, code);

    expect(locked).not.toHaveProperty('code');
    expect(landing.headers.location).toMatch(/\/reset-password\?token=/);
    expect(endsAt).toBeGreaterThan(startedAt + 24 * hour);
    expect(endsAt).toBeLessThanOrEqual(lockedBy + 24 * hour);
    expect(free.statusCode).toBe(200);
  });

  it('lasts no longer when somebody goes on guessing', async () => {
    const email = 'stubborn@example.com';
    await account(email);
    await guess(14, 'reset-password', email, await resetCode(email));
    const { name } = await newestRow('try');

    const tries = await harness.query('select id from verifications where identifier = $1', [name]);

    expect(tries).toHaveLength(10);
  });

  it('counts a right code with a wrong password too', async () => {
    const email = 'password.guessed@example.com';
    await signUp(new PhoneApp(harness.app), email);
    const code = await codeTo(email, 'verify-email');

    const wrong: number[] = [];
    for (let step = 1; step <= 10; step += 1) {
      const phone = new PhoneApp(harness.app);
      wrong.push((await redeem(phone, 'verify-email', email, code, `guess ${step}`)).statusCode);
    }
    const right = await redeem(new PhoneApp(harness.app), 'verify-email', email, code);

    expect(wrong).toEqual(Array(10).fill(401));
    expect(right.statusCode).toBe(429);
  });

  it('goes on counting after a right code, which a stranger cannot notice', async () => {
    const email = 'clumsy@example.com';
    await account(email);
    const first = await resetCode(email);
    await guess(6, 'reset-password', email, first);
    const right = await redeem(new PhoneApp(harness.app), 'reset-password', email, first);
    const second = await resetCode(email);

    const wrong = await guess(5, 'reset-password', email, second);

    expect(right.statusCode).toBe(200);
    expect(wrong.map(({ statusCode }) => statusCode)).toEqual([400, 400, 400, 400, 429]);
  });

  it('gets no more than ten tries from many phones at once', async () => {
    const email = 'flood@example.com';
    await account(email);
    const code = await resetCode(email);

    const answers = await Promise.all(
      Array.from({ length: 40 }, (_, step) =>
        redeem(new PhoneApp(harness.app), 'reset-password', email, notThis(code, step + 1))
      )
    );

    const compared = answers.filter(({ statusCode }) => statusCode === 400);
    const stopped = answers.filter(({ statusCode }) => statusCode === 429);
    expect(compared.length).toBeLessThanOrEqual(10);
    expect(compared.length + stopped.length).toBe(40);
  });

  it('does not tell whether an address has an account', async () => {
    const known = 'known@example.com';
    await account(known);
    const code = await resetCode(known);
    await askForReset(new PhoneApp(harness.app), 'nobody@example.com');

    const forKnown = await guess(11, 'reset-password', known, code);
    const forNobody = await guess(11, 'reset-password', 'nobody@example.com', code);

    const seen = (answers: LightMyRequestResponse[]) =>
      answers.map(({ statusCode, body }) => ({ statusCode, body }));
    expect(seen(forNobody)).toEqual(seen(forKnown));
    expect(forNobody.at(-1)?.statusCode).toBe(429);
  });

  it('is slowed down for one phone, like every sign-in', async () => {
    const phone = new PhoneApp(harness.app);
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const answer = await redeem(phone, 'reset-password', 'slow@example.com', '123456');
      statuses.push(answer.statusCode);
    }

    expect(statuses).toEqual([400, 400, 400, 429]);
  });
});

describe('the way in for the codes', () => {
  it('answers the app alone, and no page of the web', async () => {
    const email = 'page@example.com';
    await account(email);
    const code = await resetCode(email);

    const response = await redeem(new Browser(harness.app), 'reset-password', email, code);

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: 'INVALID_ORIGIN' });
  });

  it.each([
    ['a kind of email without a code', { kind: 'account-exists' }],
    ['five digits', { code: '12345' }],
    ['a space', { code: '123 456' }],
    ['letters', { code: 'abcdef' }],
    ['no address', { email: undefined }],
    ['an address to confirm without the password', { kind: 'verify-email' }],
  ])('refuses %s as a broken request', async (_what, broken) => {
    const response = await new PhoneApp(harness.app).post('/api/auth/emailed-code/redeem', {
      kind: 'reset-password',
      email: 'ada@example.com',
      code: '123456',
      ...broken,
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('writes no code, no token and no address in its tables or its logs', async () => {
    const email = 'secret.ada@example.com';
    await account(email);
    const code = await resetCode(email);
    const { url } = await emailTo(email, 'reset-password');
    const token = new URL(url).pathname.split('/').at(-1) ?? '';
    await redeem(new PhoneApp(harness.app), 'reset-password', email, notThis(code));
    const rows = JSON.stringify(await harness.query('select * from verifications'));
    await redeem(new PhoneApp(harness.app), 'reset-password', email, code);

    for (const written of [rows, JSON.stringify(harness.logs)]) {
      expect(written).not.toContain(`"${code}"`);
      expect(written).not.toContain(token);
      expect(written).not.toContain(email);
    }
  });
});

describe('an API without a phone app', () => {
  it('sends no codes, takes none and counts none', async () => {
    const other = await startHarness({ databaseUrl: database.url });
    try {
      const phone = new PhoneApp(other.app);
      await signUp(phone, 'alone@example.com');
      const email = await emailTo('alone@example.com', 'verify-email', other);
      const answer = await redeem(phone, 'verify-email', 'alone@example.com', '123456');

      expect(email).not.toHaveProperty('code');
      expect(answer.statusCode).toBe(404);
      expect(await metricPoints(other.reader, 'auth.emailed_code.checks')).toEqual([]);
    } finally {
      await other.close();
    }
  });
});
