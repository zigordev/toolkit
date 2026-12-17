import { useSyncExternalStore } from 'react';

function unchanging() {
  return () => {};
}

function inTheBrowser() {
  return true;
}

function onTheServer() {
  return false;
}

export function useInTheBrowser(): boolean {
  return useSyncExternalStore(unchanging, inTheBrowser, onTheServer);
}
