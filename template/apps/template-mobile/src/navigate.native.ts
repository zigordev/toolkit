import { type Href, router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { authClient } from './auth-client.native';
import { screensAfterSignIn, startScreen } from './routes';
import { type Problem, type SignInValues, signInWithPassword } from './sign-in';

function openOnly([first, ...others]: readonly [Href, ...Href[]]): void {
  if (router.canDismiss()) {
    router.dismissAll();
  }
  router.replace(first);
  for (const screen of others) {
    router.push(screen);
  }
}

export function openApp(next: string | undefined): void {
  openOnly(screensAfterSignIn(next));
}

export async function enterWithPassword(
  values: SignInValues,
  next: string | undefined
): Promise<Problem | null> {
  const step = await signInWithPassword(authClient, values);
  if (step === 'signed-in') {
    openApp(next);
    return null;
  }
  if (step === 'two-factor') {
    router.replace({ pathname: '/two-factor', params: { next } });
    return null;
  }
  return step;
}

export function OpenApp({ next }: { readonly next: string | undefined }) {
  useFocusEffect(useCallback(() => openApp(next), [next]));
  return null;
}

export function OpenStart() {
  useFocusEffect(useCallback(() => openOnly([startScreen]), []));
  return null;
}
