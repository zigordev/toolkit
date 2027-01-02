import { createHash } from 'node:crypto';

interface AuthEmailBase {
  readonly to: string;
  readonly name: string;
  readonly idempotencyKey: string;
  readonly request: Request | undefined;
}

interface LinkEmailBase extends AuthEmailBase {
  readonly url: string;
  readonly code?: string;
}

export interface VerifyEmailMessage extends LinkEmailBase {
  readonly kind: 'verify-email';
}

export interface ResetPasswordMessage extends LinkEmailBase {
  readonly kind: 'reset-password';
}

export interface AccountExistsMessage extends AuthEmailBase {
  readonly kind: 'account-exists';
}

export interface DeleteAccountMessage extends LinkEmailBase {
  readonly kind: 'delete-account';
}

export type AuthEmail =
  VerifyEmailMessage | ResetPasswordMessage | AccountExistsMessage | DeleteAccountMessage;

export type AuthEmailKind = AuthEmail['kind'];

export type AuthEmailSender = (email: AuthEmail) => Promise<void>;

export const authEmailKinds: readonly AuthEmailKind[] = [
  'verify-email',
  'reset-password',
  'account-exists',
  'delete-account',
];

export const passwordEmailKinds: readonly AuthEmailKind[] = [
  'verify-email',
  'reset-password',
  'account-exists',
];

export const linkEmailKinds = ['verify-email', 'reset-password', 'delete-account'] as const;

export type LinkEmailKind = (typeof linkEmailKinds)[number];

const accountExistsWindowMs = 10 * 60 * 1000;

export function tokenIdempotencyKey(kind: AuthEmailKind, token: string): string {
  return `auth-${kind}-${createHash('sha256').update(token).digest('hex')}`;
}

export function accountExistsIdempotencyKey(userId: string, now: number = Date.now()): string {
  return `auth-account-exists-${userId}-${Math.floor(now / accountExistsWindowMs)}`;
}
