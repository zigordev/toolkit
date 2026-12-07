import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@zigordev/ui-native';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { api } from '../src/api-client.native';
import { authClient } from '../src/auth-client.native';
import {
  type Platform,
  type PushState,
  pushTextOf,
  rememberDevice,
  stopPush,
  turnOnPush,
} from '../src/push';
import { deviceMemory, pushDevice } from '../src/push-device.native';
import { forgetPerson } from '../src/query-client';
import { Body, Screen } from '../src/screen.native';
import { signOut } from '../src/sign-in';

async function registerDevice(token: string, platform: Platform): Promise<string | undefined> {
  try {
    const { data } = await api.client.POST('/api/v1/devices', { body: { token, platform } });
    return data?.id;
  } catch {
    return undefined;
  }
}

async function removeDevice(deviceId: string): Promise<void> {
  await api.client.DELETE('/api/v1/devices/{deviceId}', { params: { path: { deviceId } } });
}

export default function Account() {
  const t = useTranslations();
  const session = authClient.useSession();
  const queries = useQueryClient();
  const [push, setPush] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);

  if (session.data === null) {
    return session.isPending ? <Screen /> : <Redirect href="/sign-in" />;
  }

  const { name, email } = session.data.user;

  async function turnOn() {
    setBusy(true);
    const outcome = await turnOnPush(pushDevice, registerDevice, t('push.channel'));
    await rememberDevice(deviceMemory, outcome);
    setBusy(false);
    setPush(outcome.state);
  }

  function leave() {
    router.dismissTo('/');
    forgetPerson(queries);
    void stopPush(deviceMemory, removeDevice).then(() => signOut(authClient));
  }

  return (
    <Screen>
      <Body testID="who">{t('account.who', { name, email })}</Body>
      {push === null ? null : <Body testID="push-state">{t(pushTextOf(push))}</Body>}
      {push === 'on' ? null : (
        <Button variant="soft" loading={busy} onPress={() => void turnOn()} testID="push-on">
          {t('push.turnOn')}
        </Button>
      )}
      <Button variant="outline" tone="neutral" onPress={leave} testID="sign-out">
        {t('account.signOut')}
      </Button>
    </Screen>
  );
}
