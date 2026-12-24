import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const client = createRequire(import.meta.url).resolve('@better-auth/expo/client');
const app = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const onlyForGoogleSignIn = 'expo-web-browser';

function expoLibraries(code: string): string[] {
  const loads = code.matchAll(/\b(?:from|import)[ (]*["'](expo-[a-z-]+)["']/g);
  return [...new Set([...loads].flatMap(([, name]) => name ?? []))].sort();
}

describe("Better Auth's client on the phone", () => {
  it('finds in the app every Expo library that it loads, so that no start trips over a missing one', () => {
    const loaded = expoLibraries(readFileSync(client, 'utf8'));

    expect(loaded).toEqual(['expo-constants', 'expo-linking', 'expo-network', onlyForGoogleSignIn]);
    expect(Object.keys(app.dependencies)).toEqual(
      expect.arrayContaining(loaded.filter((name) => name !== onlyForGoogleSignIn))
    );
  });
});
