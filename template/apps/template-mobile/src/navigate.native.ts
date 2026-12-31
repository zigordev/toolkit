import { type Href, router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { screensAfterSignIn, startScreen } from './routes';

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

export function OpenApp({ next }: { readonly next: string | undefined }) {
  useFocusEffect(useCallback(() => openApp(next), [next]));
  return null;
}

export function OpenStart() {
  useFocusEffect(useCallback(() => openOnly([startScreen]), []));
  return null;
}
