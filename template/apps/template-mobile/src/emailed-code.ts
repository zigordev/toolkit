import type { Schema } from './forms';
import { type Answer, type Problem, problemOf } from './sign-in';

export type EmailedCodeKind = 'verify-email' | 'reset-password' | 'delete-account';

export type SentCode =
  | { readonly kind: 'verify-email'; readonly email: string; readonly password: string }
  | { readonly kind: Exclude<EmailedCodeKind, 'verify-email'>; readonly email: string };

export type CodeProblem = 'locked' | Problem;

export type Redeemed = { readonly token: string } | { readonly problem: CodeProblem };

export interface CodeClient {
  readonly $fetch: (
    path: string,
    options: { readonly method: 'POST'; readonly body: Readonly<Record<string, string>> }
  ) => Promise<Answer>;
}

export interface TokenClient {
  readonly verifyEmail: (values: { readonly query: { readonly token: string } }) => Promise<Answer>;
  readonly getSession: () => Promise<Answer>;
  readonly resetPassword: (values: {
    readonly newPassword: string;
    readonly token: string;
  }) => Promise<Answer>;
  readonly deleteUser: (values: { readonly token: string }) => Promise<Answer>;
}

export const codeLength = 6;

export const secondsBetweenEmails = 60;

export const emailedCodeFields: Schema<{ readonly code: string }> = {
  safeParse(input) {
    const { code } = input as { readonly code: string };
    return code.length === codeLength
      ? { success: true, data: { code } }
      : { success: false, error: { issues: [{ path: ['code'], message: 'code-too-short' }] } };
  },
};

export async function redeemCode(
  client: CodeClient,
  sent: SentCode,
  code: string
): Promise<Redeemed> {
  try {
    const { data, error } = await client.$fetch('/emailed-code/redeem', {
      method: 'POST',
      body: { ...sent, code },
    });
    if (error !== null) {
      return { problem: error.code === 'TOO_MANY_ATTEMPTS' ? 'locked' : problemOf(error) };
    }
    return { token: (data as { readonly token: string }).token };
  } catch {
    return { problem: 'failed' };
  }
}

export function problemAfterSending(result: 'sent' | Problem, locked: boolean): CodeProblem | null {
  if (result !== 'sent') {
    return result;
  }
  return locked ? 'locked' : null;
}

export async function confirmAddress(
  client: TokenClient,
  token: string
): Promise<'signed-in' | 'confirmed' | Problem> {
  try {
    const { error } = await client.verifyEmail({ query: { token } });
    if (error !== null) {
      return problemOf(error);
    }
    const session = await client.getSession();
    return session.data === null ? 'confirmed' : 'signed-in';
  } catch {
    return 'failed';
  }
}

export async function chooseNewPassword(
  client: TokenClient,
  { password: newPassword, token }: { readonly password: string; readonly token: string }
): Promise<'changed' | 'too-old' | Problem> {
  try {
    const { error } = await client.resetPassword({ newPassword, token });
    if (error === null) {
      return 'changed';
    }
    return error.code === 'INVALID_TOKEN' ? 'too-old' : problemOf(error);
  } catch {
    return 'failed';
  }
}

export async function deleteAccount(
  client: TokenClient,
  token: string
): Promise<'deleted' | Problem> {
  try {
    const { error } = await client.deleteUser({ token });
    return error === null ? 'deleted' : problemOf(error);
  } catch {
    return 'failed';
  }
}

export function secondsLeft(until: number, now: number): number {
  return Math.max(0, Math.ceil((until - now) / 1000));
}

export function clockOf(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
