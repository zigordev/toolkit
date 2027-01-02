import type { BetterAuthPlugin } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';

export const appOriginHeader = 'expo-origin';

export function isOfApp(origins: readonly string[], address: string | null | undefined): boolean {
  return origins.some((origin) => address?.startsWith(origin));
}

export function onlyFromApp(origins: readonly string[]) {
  return createAuthMiddleware(async (ctx) => {
    if (!isOfApp(origins, ctx.headers?.get('origin'))) {
      throw new APIError('FORBIDDEN', { code: 'INVALID_ORIGIN', message: 'Invalid origin' });
    }
  });
}

export function appOrigin(): BetterAuthPlugin {
  return {
    id: 'app-origin',
    onRequest: async (request) => {
      const given = request.headers.get(appOriginHeader);
      if (given === null || request.headers.get('origin') !== null) {
        return;
      }
      const headers = new Headers(request.headers);
      headers.set('origin', given);
      return { request: new Request(request, { headers }) };
    },
  };
}
