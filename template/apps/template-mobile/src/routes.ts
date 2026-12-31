import { type AddressValue, localPath } from '../../template-web/src/lib/paths';

export const startScreen = '/';
export const mainScreen = '/notes';
export const signInScreen = '/sign-in';

export function screensAfterSignIn(next: AddressValue): readonly [string, ...string[]] {
  const asked = next === undefined || next === '' ? mainScreen : localPath(next);
  return asked === startScreen || asked === mainScreen ? [mainScreen] : [mainScreen, asked];
}

export function returnAddress(scheme: string): string {
  return `${scheme}:/${signInScreen}`;
}

export interface Opened {
  readonly path: string;
  readonly initial: boolean;
}

export function screenOf({ path, initial }: Opened, scheme: string): string | null {
  const [address, query = ''] = path.split('?');
  const answer = new URLSearchParams(query);
  if (address !== returnAddress(scheme) || !(answer.has('code') || answer.has('error'))) {
    return path;
  }
  return initial ? signInScreen : null;
}

export type StartView = 'signed-in' | 'signed-out' | 'waiting';

export interface StartFacts {
  readonly signedIn: boolean;
  readonly asking: boolean;
  readonly saved: boolean | undefined;
}

export function startViewOf({ signedIn, asking, saved }: StartFacts): StartView {
  if (signedIn) {
    return 'signed-in';
  }
  return saved === undefined || (saved && asking) ? 'waiting' : 'signed-out';
}
