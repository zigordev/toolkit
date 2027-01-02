import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import type { AuthContext, BetterAuthPlugin } from 'better-auth';
import { APIError, createAuthEndpoint, getSessionFromCtx } from 'better-auth/api';
import { symmetricDecrypt, symmetricEncrypt } from 'better-auth/crypto';
import * as z from 'zod';
import { onlyFromApp } from './app-origin.ts';
import { type LinkEmailKind, linkEmailKinds } from './emails.ts';
import type { AuthTelemetry } from './telemetry.ts';

const emailedCodePath = '/emailed-code/redeem';

const codeLength = 6;

const wrongCodes = { most: 10, withinSeconds: 24 * 60 * 60 } as const;

const refusals = {
  INVALID_CODE: { status: 'BAD_REQUEST', message: 'Invalid code' },
  INVALID_EMAIL_OR_PASSWORD: { status: 'UNAUTHORIZED', message: 'Invalid email or password' },
  TOO_MANY_ATTEMPTS: { status: 'TOO_MANY_REQUESTS', message: 'Too many wrong codes' },
} as const;

const typed = { email: z.string(), code: z.string().regex(new RegExp(`^\\d{${codeLength}}$`)) };

const handedIn = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('verify-email'), password: z.string(), ...typed }),
  z.object({ kind: z.enum(linkEmailKinds).exclude(['verify-email']), ...typed }),
]);

const kept = z.object({ code: z.string(), madeAt: z.number(), token: z.string() });

type Kept = z.output<typeof kept>;

type CodeContext = Pick<AuthContext, 'internalAdapter' | 'secret' | 'secretConfig'> & {
  readonly adapter: Pick<AuthContext['adapter'], 'count' | 'delete'>;
};

export interface EmailedCodesOptions {
  readonly origins: readonly string[];
  readonly lifetimeSeconds: number;
  readonly telemetry: Pick<AuthTelemetry, 'emailedCodeAccepted' | 'emailedCodeRefused'>;
}

export interface EmailedToken {
  readonly kind: LinkEmailKind;
  readonly email: string;
  readonly token: string;
}

function newCode(): string {
  return randomInt(10 ** codeLength)
    .toString()
    .padStart(codeLength, '0');
}

function inSeconds(seconds: number): Date {
  return new Date(Date.now() + seconds * 1000);
}

function rowsOf(context: CodeContext, kind: LinkEmailKind, email: string) {
  const name = createHmac('sha256', context.secret)
    .update(`emailed-code ${kind} ${email.toLowerCase()}`)
    .digest('base64url');
  return { code: `emailed-code-${name}`, tries: `emailed-code-try-${name}` };
}

async function sealed(context: CodeContext, value: Kept): Promise<string> {
  return symmetricEncrypt({ key: context.secretConfig, data: JSON.stringify(value) });
}

async function opened(context: CodeContext, value: string): Promise<Kept | null> {
  try {
    const data = await symmetricDecrypt({ key: context.secretConfig, data: value });
    return kept.parse(JSON.parse(data));
  } catch {
    return null;
  }
}

async function stillGood(context: CodeContext, row: string): Promise<Kept | null> {
  const found = await context.internalAdapter.findVerificationValue(row);
  return found === null || found.expiresAt <= new Date() ? null : opened(context, found.value);
}

async function triesIn(context: CodeContext, row: string): Promise<number> {
  const latest = await context.internalAdapter.findVerificationValue(row);
  return latest === null
    ? 0
    : context.adapter.count({
        model: 'verification',
        where: [
          { field: 'identifier', value: latest.identifier },
          { field: 'expiresAt', value: new Date(), operator: 'gt' },
        ],
      });
}

function isSame(one: string, other: string): boolean {
  return timingSafeEqual(Buffer.from(one), Buffer.from(other));
}

async function startTry(context: CodeContext, row: string): Promise<string | null> {
  if ((await triesIn(context, row)) >= wrongCodes.most) {
    return null;
  }
  const started = await context.internalAdapter.createVerificationValue({
    identifier: row,
    value: 'tried',
    expiresAt: inSeconds(wrongCodes.withinSeconds),
  });
  return started !== null && (await triesIn(context, row)) <= wrongCodes.most ? started.id : null;
}

async function isPasswordOf(
  context: Pick<AuthContext, 'internalAdapter' | 'password'>,
  email: string,
  password: string
): Promise<boolean> {
  const found = await context.internalAdapter.findUserByEmail(email, { includeAccounts: true });
  const hash = found?.accounts.find(({ providerId }) => providerId === 'credential')?.password;
  return typeof hash === 'string' && context.password.verify({ hash, password });
}

export function emailedCodes({ origins, lifetimeSeconds, telemetry }: EmailedCodesOptions) {
  function refusal(kind: LinkEmailKind, code: keyof typeof refusals): APIError {
    const { status, message } = refusals[code];
    telemetry.emailedCodeRefused(kind, code.toLowerCase());
    return new APIError(status, { code, message });
  }

  const redeem = createAuthEndpoint(
    emailedCodePath,
    {
      method: 'POST',
      use: [onlyFromApp(origins)],
      body: handedIn,
      metadata: { noStore: true },
    },
    async (ctx) => {
      const { kind, email, code } = ctx.body;
      const { internalAdapter } = ctx.context;
      if (kind === 'delete-account') {
        const session = await getSessionFromCtx(ctx);
        if (session?.user.email !== email.toLowerCase()) {
          throw new APIError('UNAUTHORIZED', { code: 'UNAUTHORIZED', message: 'Unauthorized' });
        }
      }
      const rows = rowsOf(ctx.context, kind, email);
      const tried = await startTry(ctx.context, rows.tries);
      if (tried === null) {
        throw refusal(kind, 'TOO_MANY_ATTEMPTS');
      }
      const asked = await stillGood(ctx.context, rows.code);
      if (asked === null || !isSame(asked.code, code)) {
        throw refusal(kind, 'INVALID_CODE');
      }
      if (kind === 'verify-email' && !(await isPasswordOf(ctx.context, email, ctx.body.password))) {
        throw refusal(kind, 'INVALID_EMAIL_OR_PASSWORD');
      }
      if ((await internalAdapter.consumeVerificationValue(rows.code)) === null) {
        throw refusal(kind, 'INVALID_CODE');
      }
      await ctx.context.adapter.delete({
        model: 'verification',
        where: [{ field: 'id', value: tried }],
      });
      telemetry.emailedCodeAccepted(kind);
      return ctx.json({ token: asked.token });
    }
  );

  const plugin: BetterAuthPlugin = {
    id: 'emailed-codes',
    endpoints: { redeemEmailedCode: redeem },
    rateLimit: [{ pathMatcher: (path) => path === emailedCodePath, window: 10, max: 3 }],
  };

  return {
    plugin,
    async codeFor(
      context: CodeContext,
      { kind, email, token }: EmailedToken
    ): Promise<string | undefined> {
      const rows = rowsOf(context, kind, email);
      if ((await triesIn(context, rows.tries)) >= wrongCodes.most) {
        return undefined;
      }
      const last = await stillGood(context, rows.code);
      const isYoung = last !== null && Date.now() < last.madeAt + lifetimeSeconds * 1000;
      const { code, madeAt } = isYoung ? last : { code: newCode(), madeAt: Date.now() };
      await context.internalAdapter.createVerificationValue({
        identifier: rows.code,
        value: await sealed(context, { code, madeAt, token }),
        expiresAt: inSeconds(lifetimeSeconds),
      });
      return code;
    },
  };
}
