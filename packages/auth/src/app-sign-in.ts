import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AuthContext, BetterAuthPlugin } from 'better-auth';
import {
  APIError,
  createAuthEndpoint,
  createAuthMiddleware,
  generateGenericState,
  getOAuthState,
} from 'better-auth/api';
import { setSessionCookie } from 'better-auth/cookies';
import { generateIdTokenNonce, getOAuthCallbackPath, type OAuthProvider } from 'better-auth/oauth2';
import * as z from 'zod';

export const appSignInFinishPath = '/app-sign-in/finish';

const secondsAtProvider = 10 * 60;

const secondsOfCode = 2 * 60;

const flowName = 'appSignIn';

const challenge = z.string().regex(/^[\w-]{43}$/);

const flow = z.object({ provider: z.string(), challenge });

const grant = flow.extend({ userId: z.string() });

type Grant = z.output<typeof grant>;

function randomValue(): string {
  return randomBytes(32).toString('base64url');
}

function challengeOf(secret: string): string {
  return createHash('sha256').update(secret).digest('base64url');
}

function answers(secret: string, given: Grant): boolean {
  return timingSafeEqual(Buffer.from(challengeOf(secret)), Buffer.from(given.challenge));
}

function identifierOf(code: string): string {
  return `app-sign-in-${code}`;
}

function grantOf(value: string | undefined): Grant | null {
  return value === undefined ? null : grant.parse(JSON.parse(value));
}

function providerOf(context: AuthContext, name: string): OAuthProvider {
  const provider = context.socialProviders.find(({ id }) => id === name);
  if (provider === undefined) {
    throw new APIError('NOT_FOUND', { code: 'PROVIDER_NOT_FOUND', message: 'Provider not found' });
  }
  return provider;
}

export function appSignIn(origins: readonly string[]): BetterAuthPlugin {
  const ofApp = (address: string) => origins.some((origin) => address.startsWith(origin));
  const appAddress = z.string().refine((value) => ofApp(value) && URL.canParse(value), {
    error: 'must be an address of the app',
  });

  const fromApp = createAuthMiddleware(async (ctx) => {
    if (!ofApp(ctx.headers?.get('origin') ?? '')) {
      throw new APIError('FORBIDDEN', { code: 'INVALID_ORIGIN', message: 'Invalid origin' });
    }
  });

  const start = createAuthEndpoint(
    '/app-sign-in/start',
    {
      method: 'POST',
      use: [fromApp],
      body: z.object({ provider: z.string(), callbackURL: appAddress }),
      metadata: { noStore: true },
    },
    async (ctx) => {
      const secret = randomValue();
      const url = new URL(`${ctx.context.baseURL}/app-sign-in/open`);
      url.searchParams.set('provider', providerOf(ctx.context, ctx.body.provider).id);
      url.searchParams.set('callbackURL', ctx.body.callbackURL);
      url.searchParams.set('challenge', challengeOf(secret));
      return ctx.json({ url: url.toString(), secret });
    }
  );

  const open = createAuthEndpoint(
    '/app-sign-in/open',
    { method: 'GET', query: flow.extend({ callbackURL: appAddress }) },
    async (ctx) => {
      const { callbackURL, ...started } = ctx.query;
      const provider = providerOf(ctx.context, started.provider);
      const idTokenNonce = generateIdTokenNonce(provider);
      const { state, codeVerifier } = await generateGenericState(ctx, {
        callbackURL,
        errorURL: callbackURL,
        codeVerifier: randomValue(),
        idTokenNonce,
        expiresAt: Date.now() + secondsAtProvider * 1000,
        serverContext: { [flowName]: started },
      });
      const address = await provider.createAuthorizationURL({
        state,
        codeVerifier,
        idTokenNonce,
        redirectURI: `${ctx.context.baseURL}${getOAuthCallbackPath(provider)}`,
      });
      throw ctx.redirect(address.toString());
    }
  );

  const handOver = createAuthMiddleware(async (ctx) => {
    const { newSession, responseHeaders, internalAdapter } = ctx.context;
    const state = await getOAuthState();
    const started = flow.safeParse(state?.serverContext?.[flowName]);
    if (!newSession || state === null || !started.success) {
      return;
    }
    responseHeaders?.delete('set-cookie');
    await internalAdapter.deleteSession(newSession.session.token);
    ctx.context.setNewSession(null);
    const code = randomValue();
    const given: Grant = { ...started.data, userId: newSession.user.id };
    await internalAdapter.createVerificationValue({
      identifier: identifierOf(code),
      value: JSON.stringify(given),
      expiresAt: new Date(Date.now() + secondsOfCode * 1000),
    });
    const back = new URL(state.callbackURL);
    back.searchParams.set('code', code);
    ctx.setHeader('location', back.toString());
  });

  const finish = createAuthEndpoint(
    appSignInFinishPath,
    {
      method: 'POST',
      use: [fromApp],
      body: z.object({ provider: z.string(), code: z.string(), secret: z.string() }),
      metadata: { noStore: true },
    },
    async (ctx) => {
      const { provider, code, secret } = ctx.body;
      const { internalAdapter } = ctx.context;
      const kept = await internalAdapter.consumeVerificationValue(identifierOf(code));
      const given = grantOf(kept?.value);
      const holds = given !== null && given.provider === provider && answers(secret, given);
      const user = holds ? await internalAdapter.findUserById(given.userId) : null;
      if (user === null) {
        throw new APIError('UNAUTHORIZED', { code: 'INVALID_GRANT', message: 'Invalid grant' });
      }
      const session = await internalAdapter.createSession(user.id);
      await setSessionCookie(ctx, { session, user });
      return ctx.json({ status: true });
    }
  );

  return {
    id: 'app-sign-in',
    endpoints: { startAppSignIn: start, openAppSignIn: open, finishAppSignIn: finish },
    hooks: { after: [{ matcher: ({ path }) => path === '/callback/:id', handler: handOver }] },
    rateLimit: [{ pathMatcher: (path) => path.startsWith('/app-sign-in/'), window: 10, max: 3 }],
  };
}
