import { describe, expect, it, vi } from 'vitest';
import {
  type CodeClient,
  chooseNewPassword,
  clockOf,
  confirmAddress,
  deleteAccount,
  emailedCodeFields,
  problemAfterSending,
  redeemCode,
  secondsLeft,
  type TokenClient,
} from './emailed-code';
import { check } from './forms';
import { RequestTimeoutError } from './timeout';

const email = 'ada@example.com';
const code = '048151';
const asked = { kind: 'reset-password', email } as const;
const token = 'the token of the link';

type Answers = () => Promise<{ data: unknown; error: unknown }>;

const fine: Answers = async () => ({ data: { status: true }, error: null });
const refused =
  (error: { code?: string; status: number }): Answers =>
  async () => ({ data: null, error });
const silent: Answers = async () => {
  throw new RequestTimeoutError(10_000);
};

function codeClient(answer: Answers) {
  const call = vi.fn(answer);
  return { client: { $fetch: call } as unknown as CodeClient, call };
}

function tokenClient(answer: Answers, session: unknown = { user: { id: 'ada' } }) {
  const call = vi.fn(answer);
  const client = {
    verifyEmail: call,
    resetPassword: call,
    deleteUser: call,
    getSession: async () => ({ data: session, error: null }),
  } as unknown as TokenClient;
  return { client, call };
}

describe('emailedCodeFields', () => {
  it('takes six digits, and asks for the rest of a shorter code', () => {
    expect(check(emailedCodeFields, { code: '048151' })).toEqual({
      values: { code: '048151' },
      problems: {},
    });
    expect(check(emailedCodeFields, { code: '0481' })).toEqual({
      values: null,
      problems: { code: 'code-too-short' },
    });
  });
});

describe('redeemCode', () => {
  it('gets the token that the link in the email stands for', async () => {
    const { client, call } = codeClient(async () => ({ data: { token }, error: null }));

    expect(await redeemCode(client, asked, code)).toEqual({ token });
    expect(call).toHaveBeenCalledWith('/emailed-code/redeem', {
      method: 'POST',
      body: { kind: 'reset-password', email, code },
    });
  });

  it('hands in the password with the code for a new address, and says when it is another one', async () => {
    const password = 'correct horse battery staple';
    const { client, call } = codeClient(
      refused({ code: 'INVALID_EMAIL_OR_PASSWORD', status: 401 })
    );

    const redeemed = await redeemCode(client, { kind: 'verify-email', email, password }, code);

    expect(redeemed).toEqual({ problem: 'wrong-credentials' });
    expect(call).toHaveBeenCalledWith('/emailed-code/redeem', {
      method: 'POST',
      body: { kind: 'verify-email', email, password, code },
    });
  });

  it('tells too many wrong codes, which a new email ends, from too many requests', async () => {
    const problem = async (answer: Answers) => redeemCode(codeClient(answer).client, asked, code);

    expect(await problem(refused({ code: 'INVALID_CODE', status: 400 }))).toEqual({
      problem: 'wrong-code',
    });
    expect(await problem(refused({ code: 'TOO_MANY_ATTEMPTS', status: 429 }))).toEqual({
      problem: 'locked',
    });
    expect(await problem(refused({ status: 429 }))).toEqual({ problem: 'too-many' });
    expect(await problem(refused({ code: 'UNAUTHORIZED', status: 401 }))).toEqual({
      problem: 'failed',
    });
    expect(await problem(silent)).toEqual({ problem: 'failed' });
  });
});

describe('problemAfterSending', () => {
  it('has nothing to say once another email is on its way', () => {
    expect(problemAfterSending('sent', false)).toBeNull();
    expect(problemAfterSending('too-many', false)).toBe('too-many');
  });

  it('goes on saying what comes in that email after too many wrong codes', () => {
    expect(problemAfterSending('sent', true)).toBe('locked');
    expect(problemAfterSending('failed', true)).toBe('failed');
  });
});

describe('confirmAddress', () => {
  it('signs the person in with the first code for the address', async () => {
    const { client, call } = tokenClient(fine);

    expect(await confirmAddress(client, token)).toBe('signed-in');
    expect(call).toHaveBeenCalledWith({ query: { token } });
  });

  it('says so when the address was confirmed before, because nobody is signed in then', async () => {
    expect(await confirmAddress(tokenClient(fine, null).client, token)).toBe('confirmed');
  });

  it('fails plainly', async () => {
    const old = tokenClient(refused({ code: 'TOKEN_EXPIRED', status: 401 }));

    expect(await confirmAddress(old.client, token)).toBe('failed');
    expect(await confirmAddress(tokenClient(silent).client, token)).toBe('failed');
  });
});

describe('chooseNewPassword', () => {
  const values = { password: 'correct horse battery staple', token };

  it('sets the password', async () => {
    const { client, call } = tokenClient(fine);

    expect(await chooseNewPassword(client, values)).toBe('changed');
    expect(call).toHaveBeenCalledWith({ newPassword: values.password, token });
  });

  it('says when the hour of the code is over, and fails plainly otherwise', async () => {
    const old = tokenClient(refused({ code: 'INVALID_TOKEN', status: 400 }));

    expect(await chooseNewPassword(old.client, values)).toBe('too-old');
    expect(await chooseNewPassword(tokenClient(refused({ status: 429 })).client, values)).toBe(
      'too-many'
    );
    expect(await chooseNewPassword(tokenClient(silent).client, values)).toBe('failed');
  });
});

describe('deleteAccount', () => {
  it('deletes the account, or says what went wrong', async () => {
    const { client, call } = tokenClient(fine);

    expect(await deleteAccount(client, token)).toBe('deleted');
    expect(call).toHaveBeenCalledWith({ token });
    expect(await deleteAccount(tokenClient(refused({ status: 404 })).client, token)).toBe('failed');
    expect(await deleteAccount(tokenClient(silent).client, token)).toBe('failed');
  });
});

describe('the wait for another email', () => {
  it('counts whole seconds down to zero, also after the app was away for longer', () => {
    expect(secondsLeft(60_000, 0)).toBe(60);
    expect(secondsLeft(60_000, 14_999)).toBe(46);
    expect(secondsLeft(60_000, 15_000)).toBe(45);
    expect(secondsLeft(60_000, 300_000)).toBe(0);
  });

  it('reads as a clock', () => {
    expect([60, 45, 5, 0].map(clockOf)).toEqual(['1:00', '0:45', '0:05', '0:00']);
  });
});
