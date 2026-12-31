import type { AuthClient } from '@zigordev/auth/client';
import { describe, expect, it, vi } from 'vitest';
import {
  addPasskey,
  confirmTwoFactor,
  deleteAccount,
  enableTwoFactor,
  problemOf,
  requestPasswordReset,
  resetPassword,
  signInWithGoogle,
  signInWithPasskey,
  signInWithPassword,
  signOut,
  signUp,
  verifyCode,
} from './sign-in.ts';

interface Answer {
  readonly data: unknown;
  readonly error: { readonly code?: string; readonly status?: number } | null;
}

const ok = (data: unknown = {}): Answer => ({ data, error: null });
const failed = (code?: string): Answer => ({
  data: null,
  error: code === undefined ? {} : { code },
});

function clientAnswering(answers: Record<string, Answer | undefined>) {
  const answer = (name: string) => vi.fn(async () => answers[name] ?? ok());
  const client = {
    signIn: { email: answer('email'), social: answer('social'), passkey: answer('passkey') },
    signUp: { email: answer('signUp') },
    requestPasswordReset: answer('requestPasswordReset'),
    resetPassword: answer('resetPassword'),
    twoFactor: {
      verifyTotp: answer('totp'),
      verifyBackupCode: answer('backup'),
      enable: answer('enable'),
    },
    passkey: { addPasskey: answer('addPasskey') },
    deleteUser: answer('deleteUser'),
    signOut: answer('signOut'),
  };
  return { client, auth: client as unknown as AuthClient };
}

describe('signing in with a password', () => {
  it('names the next page, for the client to open and for a confirmation email that goes out', async () => {
    const values = { email: 'ada@example.com', password: 'p' };
    const { client, auth } = clientAnswering({});

    expect(await signInWithPassword(auth, values, '/es/notes')).toBeNull();
    expect(client.signIn.email).toHaveBeenCalledWith({ ...values, callbackURL: '/es/notes' });
  });

  it('says why it failed, as a code the page puts into words', async () => {
    const values = { email: '', password: '' };
    const wrong = clientAnswering({ email: failed('INVALID_EMAIL_OR_PASSWORD') });

    expect(await signInWithPassword(wrong.auth, values, '/')).toBe('wrong-credentials');
    expect(await signInWithPassword(clientAnswering({ email: failed() }).auth, values, '/')).toBe(
      'failed'
    );
  });
});

describe('the other ways to sign in', () => {
  it('starts Google with the next page as its callback', async () => {
    const { client, auth } = clientAnswering({});

    expect(await signInWithGoogle(auth, '/notes')).toBeNull();
    expect(client.signIn.social).toHaveBeenCalledWith({
      provider: 'google',
      callbackURL: '/notes',
    });
    expect(await signInWithGoogle(clientAnswering({ social: failed() }).auth, '/')).toBe('failed');
  });

  it('signs in with a passkey and goes on, or says why not', async () => {
    const go = vi.fn();

    expect(await signInWithPasskey(clientAnswering({}).auth, '/notes', go)).toBeNull();
    expect(go).toHaveBeenCalledWith('/notes');
    expect(await signInWithPasskey(clientAnswering({ passkey: failed() }).auth, '/', go)).toBe(
      'failed'
    );
  });

  it('signs up and sends the confirmation link to the page it is given', async () => {
    const { client, auth } = clientAnswering({});

    expect(
      await signUp(auth, { name: 'Ada', email: 'ada@example.com', password: 'p' }, '/es/notes')
    ).toBeNull();
    expect(client.signUp.email).toHaveBeenCalledWith({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'p',
      callbackURL: '/es/notes',
    });
    expect(
      await signUp(
        clientAnswering({ signUp: failed() }).auth,
        {
          name: '',
          email: '',
          password: '',
        },
        '/account'
      )
    ).toBe('failed');
  });
});

describe('a forgotten password', () => {
  it('asks for the link, and names the page that it opens', async () => {
    const { client, auth } = clientAnswering({});
    const values = { email: 'ada@example.com' };

    expect(await requestPasswordReset(auth, values, '/es/reset-password')).toBeNull();
    expect(client.requestPasswordReset).toHaveBeenCalledWith({
      email: 'ada@example.com',
      redirectTo: '/es/reset-password',
    });
    const refused = clientAnswering({ requestPasswordReset: failed() });
    expect(await requestPasswordReset(refused.auth, values, '/reset-password')).toBe('failed');
  });

  it('sets the new password with the token of the link', async () => {
    const { client, auth } = clientAnswering({});

    expect(await resetPassword(auth, { password: 'correct horse battery' }, 'from-the-link')).toBe(
      'changed'
    );
    expect(client.resetPassword).toHaveBeenCalledWith({
      newPassword: 'correct horse battery',
      token: 'from-the-link',
    });
  });

  it.each([
    ['INVALID_TOKEN', 'old-link'],
    [undefined, 'failed'],
  ])('tells a link that no longer works from another failure: %s is %s', async (code, result) => {
    const { auth } = clientAnswering({ resetPassword: failed(code) });

    expect(await resetPassword(auth, { password: 'correct horse battery' }, 'used')).toBe(result);
  });
});

describe('the second factor', () => {
  it('takes 6 digits as an authenticator code and anything else as a backup code, and goes on to the next page', async () => {
    const go = vi.fn();
    const { client, auth } = clientAnswering({});

    expect(await verifyCode(auth, { code: '123456', trust: true }, '/notes', go)).toBeNull();
    expect(client.twoFactor.verifyTotp).toHaveBeenCalledWith({ code: '123456', trustDevice: true });
    await verifyCode(auth, { code: 'abcde-fghij', trust: false }, '/account', go);
    expect(client.twoFactor.verifyBackupCode).toHaveBeenCalledWith({
      code: 'abcde-fghij',
      trustDevice: false,
    });
    expect(go.mock.calls).toEqual([['/notes'], ['/account']]);
    expect(
      await verifyCode(
        clientAnswering({ totp: failed('INVALID_CODE') }).auth,
        { code: '000000', trust: false },
        '/notes',
        go
      )
    ).toBe('wrong-code');
    expect(go).toHaveBeenCalledTimes(2);
  });

  it('turns two-factor on with the address for the app and the backup codes', async () => {
    const setup = {
      method: 'totp',
      totpURI: 'otpauth://totp/Template:ada',
      backupCodes: ['a', 'b'],
    };

    expect(
      await enableTwoFactor(clientAnswering({ enable: ok(setup) }).auth, { password: 'p' })
    ).toEqual({ totpURI: setup.totpURI, backupCodes: ['a', 'b'] });
    expect(
      await enableTwoFactor(clientAnswering({ enable: ok({ method: 'otp' }) }).auth, {
        password: '',
      })
    ).toBe('failed');
    expect(
      await enableTwoFactor(clientAnswering({ enable: failed('INVALID_PASSWORD') }).auth, {
        password: '',
      })
    ).toBe('wrong-credentials');
    expect(await confirmTwoFactor(clientAnswering({}).auth, { code: '123456' })).toBe('on');
    expect(
      await confirmTwoFactor(clientAnswering({ totp: failed('OTP_HAS_EXPIRED') }).auth, {
        code: '',
      })
    ).toBe('wrong-code');
  });
});

describe('the account page', () => {
  it('adds a passkey, asks for the deletion link, and signs out', async () => {
    const go = vi.fn();
    const { client, auth } = clientAnswering({});

    expect(await addPasskey(auth, { name: 'Laptop' })).toBe('added');
    expect(await addPasskey(clientAnswering({ addPasskey: failed() }).auth, { name: '' })).toBe(
      'failed'
    );
    expect(await deleteAccount(auth, '/es')).toBe('asked');
    expect(client.deleteUser).toHaveBeenCalledWith({ callbackURL: '/es' });
    expect(await deleteAccount(clientAnswering({ deleteUser: failed() }).auth, '/')).toBe('failed');
    await signOut(auth, go);
    expect(client.signOut).toHaveBeenCalled();
    expect(go).toHaveBeenCalledWith('/');
  });
});

describe('problemOf', () => {
  it.each([
    [{ code: 'INVALID_EMAIL_OR_PASSWORD' }, 'wrong-credentials'],
    [{ code: 'INVALID_PASSWORD' }, 'wrong-credentials'],
    [{ code: 'EMAIL_NOT_VERIFIED' }, 'not-verified'],
    [{ code: 'INVALID_CODE' }, 'wrong-code'],
    [{ code: 'INVALID_BACKUP_CODE' }, 'wrong-code'],
    [{ code: 'OTP_HAS_EXPIRED' }, 'wrong-code'],
    [{ code: 'TOO_MANY_ATTEMPTS' }, 'too-many'],
    [{ code: 'TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE' }, 'too-many'],
    [{ status: 429 }, 'too-many'],
    [{ code: 'SOMETHING_ELSE', status: 500 }, 'failed'],
    [{}, 'failed'],
  ])('turns %j into %s', (error, problem) => {
    expect(problemOf(error)).toBe(problem);
  });
});
