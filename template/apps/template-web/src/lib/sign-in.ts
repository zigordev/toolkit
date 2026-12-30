import type { AuthClient } from '@zigordev/auth/client';
import type {
  CodeValues,
  ConfirmValues,
  EmailValues,
  NewPasswordValues,
  PasskeyValues,
  PasswordValues,
  SignInValues,
  SignUpValues,
} from './forms.ts';

export type Go = (path: string) => void;

export type Problem = 'wrong-credentials' | 'not-verified' | 'wrong-code' | 'too-many' | 'failed';

export interface TwoFactorSetup {
  readonly totpURI: string;
  readonly backupCodes: readonly string[];
}

interface Failure {
  readonly code?: string | undefined;
  readonly status?: number | undefined;
}

export function problemOf(error: Failure): Problem {
  if (error.status === 429) {
    return 'too-many';
  }
  switch (error.code) {
    case 'INVALID_EMAIL_OR_PASSWORD':
    case 'INVALID_PASSWORD':
      return 'wrong-credentials';
    case 'EMAIL_NOT_VERIFIED':
      return 'not-verified';
    case 'INVALID_CODE':
    case 'INVALID_BACKUP_CODE':
    case 'OTP_HAS_EXPIRED':
      return 'wrong-code';
    case 'TOO_MANY_ATTEMPTS':
    case 'TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE':
      return 'too-many';
    default:
      return 'failed';
  }
}

export async function signInWithPassword(
  client: AuthClient,
  values: SignInValues,
  callbackURL: string
): Promise<Problem | null> {
  const { error } = await client.signIn.email({ ...values, callbackURL });
  return error === null ? null : problemOf(error);
}

export async function signInWithGoogle(client: AuthClient, next: string): Promise<Problem | null> {
  const { error } = await client.signIn.social({
    provider: 'google',
    callbackURL: next,
  });
  return error === null ? null : problemOf(error);
}

export async function signInWithPasskey(
  client: AuthClient,
  next: string,
  go: Go
): Promise<Problem | null> {
  const result = await client.signIn.passkey();
  if (result?.error) {
    return problemOf(result.error);
  }
  go(next);
  return null;
}

export async function signUp(
  client: AuthClient,
  values: SignUpValues,
  callbackURL: string
): Promise<Problem | null> {
  const { error } = await client.signUp.email({ ...values, callbackURL });
  return error === null ? null : problemOf(error);
}

export async function requestPasswordReset(
  client: AuthClient,
  { email }: EmailValues,
  redirectTo: string
): Promise<Problem | null> {
  const { error } = await client.requestPasswordReset({ email, redirectTo });
  return error === null ? null : problemOf(error);
}

export async function resetPassword(
  client: AuthClient,
  { password: newPassword }: NewPasswordValues,
  token: string
): Promise<'changed' | 'old-link' | Problem> {
  const { error } = await client.resetPassword({ newPassword, token });
  if (error === null) {
    return 'changed';
  }
  return error.code === 'INVALID_TOKEN' ? 'old-link' : problemOf(error);
}

export async function verifyCode(
  client: AuthClient,
  { code, trust: trustDevice }: CodeValues,
  next: string,
  go: Go
): Promise<Problem | null> {
  const { error } =
    code.length === 6
      ? await client.twoFactor.verifyTotp({ code, trustDevice })
      : await client.twoFactor.verifyBackupCode({ code, trustDevice });
  if (error !== null) {
    return problemOf(error);
  }
  go(next);
  return null;
}

export async function addPasskey(
  client: AuthClient,
  values: PasskeyValues
): Promise<'added' | Problem> {
  const result = await client.passkey.addPasskey(values);
  return result?.error ? problemOf(result.error) : 'added';
}

export async function enableTwoFactor(
  client: AuthClient,
  values: PasswordValues
): Promise<TwoFactorSetup | Problem> {
  const { data, error } = await client.twoFactor.enable(values);
  if (error === null && data !== null && data.method === 'totp') {
    return { totpURI: data.totpURI, backupCodes: data.backupCodes };
  }
  return error === null ? 'failed' : problemOf(error);
}

export async function confirmTwoFactor(
  client: AuthClient,
  values: ConfirmValues
): Promise<'on' | Problem> {
  const { error } = await client.twoFactor.verifyTotp(values);
  return error === null ? 'on' : problemOf(error);
}

export async function deleteAccount(
  client: AuthClient,
  callbackURL: string
): Promise<'asked' | Problem> {
  const { error } = await client.deleteUser({ callbackURL });
  return error === null ? 'asked' : problemOf(error);
}

export async function signOut(client: AuthClient, go: Go): Promise<void> {
  await client.signOut();
  go('/');
}
