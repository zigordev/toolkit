import type { BetterAuthPlugin } from 'better-auth';
import { createAuthMiddleware } from 'better-auth/api';

const addressFields = ['callbackURL', 'newUserCallbackURL', 'redirectTo'];
const controlCharacter = /\p{Cc}/u;
const beyondAscii = /[^\p{ASCII}\p{Cc}]+/gu;
const webProtocols = new Set(['http:', 'https:']);

export function encodedAddress(address: string): string {
  const encoded = address.toWellFormed().replace(beyondAscii, encodeURIComponent);
  const url = controlCharacter.test(encoded) ? URL.parse(encoded) : null;
  return url !== null && webProtocols.has(url.protocol) ? url.href : encoded;
}

function encodedIn(part: unknown): Record<string, string> | undefined {
  const given = Object(part) as Readonly<Record<string, unknown>>;
  const encoded = addressFields.flatMap((name) => {
    const address = given[name];
    return typeof address === 'string' ? [[name, encodedAddress(address)] as const] : [];
  });
  const changed = encoded.filter(([name, address]) => address !== given[name]);
  return changed.length === 0 ? undefined : Object.fromEntries(changed);
}

export function returnAddresses(): BetterAuthPlugin {
  return {
    id: 'return-addresses',
    hooks: {
      before: [
        {
          matcher: ({ body, query }) => (encodedIn(body) ?? encodedIn(query)) !== undefined,
          handler: createAuthMiddleware(async ({ body, query }) => ({
            context: { body: encodedIn(body), query: encodedIn(query) },
          })),
        },
      ],
    },
  };
}
