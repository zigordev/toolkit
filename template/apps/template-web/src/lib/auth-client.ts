import { type AuthClient, createAuthClient } from '@zigordev/auth/client';
import { go } from './navigate.ts';
import { localPath, withNext } from './paths.ts';

let client: AuthClient | undefined;

export function getAuthClient(): AuthClient {
  client ??= createAuthClient({
    onTwoFactorRedirect: () => {
      const asked = new URLSearchParams(window.location.search).getAll('next');
      go(withNext('/two-factor', localPath(asked.length > 1 ? asked : asked[0])));
    },
  });
  return client;
}
