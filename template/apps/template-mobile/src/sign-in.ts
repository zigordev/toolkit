import type {
  CodeValues,
  EmailValues,
  SignInValues,
  SignUpValues,
} from '../../template-web/src/lib/forms';
import { type Problem, problemOf } from '../../template-web/src/lib/sign-in';

export { localPath } from '../../template-web/src/lib/paths';
export { type Problem, problemOf, type SignInValues };

export type SignInStep = 'signed-in' | 'two-factor' | Problem;

export interface Failure {
  readonly code?: string | undefined;
  readonly status?: number | undefined;
}

export interface Answer {
  readonly data: unknown;
  readonly error: Failure | null;
}

interface Code {
  readonly code: string;
  readonly trustDevice: boolean;
}

export interface SignInClient {
  readonly signIn: { readonly email: (values: SignInValues) => Promise<Answer> };
  readonly twoFactor: {
    readonly verifyTotp: (values: Code) => Promise<Answer>;
    readonly verifyBackupCode: (values: Code) => Promise<Answer>;
  };
  readonly signOut: () => Promise<unknown>;
}

export interface AccountClient {
  readonly signUp: {
    readonly email: (values: SignUpValues & { readonly callbackURL: string }) => Promise<Answer>;
  };
  readonly requestPasswordReset: (
    values: EmailValues & { readonly redirectTo: string }
  ) => Promise<Answer>;
}

export interface DeletionClient {
  readonly deleteUser: () => Promise<Answer>;
}

function asksForCode(data: unknown): boolean {
  return typeof data === 'object' && data !== null && 'twoFactorRedirect' in data;
}

export async function signInWithPassword(
  client: SignInClient,
  values: SignInValues
): Promise<SignInStep> {
  try {
    const { data, error } = await client.signIn.email(values);
    if (error !== null) {
      return problemOf(error);
    }
    return asksForCode(data) ? 'two-factor' : 'signed-in';
  } catch {
    return 'failed';
  }
}

export async function verifyCode(
  client: SignInClient,
  { code, trust }: CodeValues
): Promise<'signed-in' | Problem> {
  const values = { code, trustDevice: trust };
  try {
    const { error } =
      code.length === 6
        ? await client.twoFactor.verifyTotp(values)
        : await client.twoFactor.verifyBackupCode(values);
    return error === null ? 'signed-in' : problemOf(error);
  } catch {
    return 'failed';
  }
}

async function sent(request: Promise<Answer>): Promise<'sent' | Problem> {
  try {
    const { error } = await request;
    return error === null ? 'sent' : problemOf(error);
  } catch {
    return 'failed';
  }
}

export function signUp(
  client: AccountClient,
  values: SignUpValues,
  callbackURL: string
): Promise<'sent' | Problem> {
  return sent(client.signUp.email({ ...values, callbackURL }));
}

export function requestPasswordReset(
  client: AccountClient,
  values: EmailValues,
  redirectTo: string
): Promise<'sent' | Problem> {
  return sent(client.requestPasswordReset({ ...values, redirectTo }));
}

export function askToDelete(client: DeletionClient): Promise<'sent' | Problem> {
  return sent(client.deleteUser());
}

export async function signOut(client: SignInClient): Promise<void> {
  await client.signOut().catch(() => undefined);
}
