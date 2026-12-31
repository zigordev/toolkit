import { GoogleButton } from '@zigordev/ui-native';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Keyboard } from 'react-native';
import { useTranslations } from 'use-intl';
import { authClient, authNames } from './auth-client.native';
import { signInWithGoogle } from './google';
import { openApp } from './navigate.native';
import { returnAddress } from './routes';
import { googleText } from './texts';

const back = returnAddress(authNames.scheme);

async function openBrowser(address: string): Promise<string | null> {
  const result = await WebBrowser.openAuthSessionAsync(address, back, { createTask: false });
  return 'url' in result ? result.url : null;
}

export interface GoogleProps {
  readonly next: string | undefined;
  readonly onProblem: (message: string | null) => void;
}

export function Google({ next, onProblem }: GoogleProps) {
  const t = useTranslations();
  const [busy, setBusy] = useState(false);

  async function start() {
    Keyboard.dismiss();
    setBusy(true);
    onProblem(null);
    const step = await signInWithGoogle(authClient, openBrowser, back);
    setBusy(false);
    if (step === 'signed-in') {
      openApp(next);
    } else if (step !== 'left') {
      onProblem(googleText(t, step));
    }
  }

  return (
    <GoogleButton size="lg" loading={busy} onPress={() => void start()} testID="google">
      {t('signIn.google')}
    </GoogleButton>
  );
}
