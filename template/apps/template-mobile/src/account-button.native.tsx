import { Avatar, useTokens } from '@zigordev/ui-native';
import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { useTranslations } from 'use-intl';
import { authClient } from './auth-client.native';

export function AccountButton() {
  const t = useTranslations('accountMenu');
  const tokens = useTokens();
  const { data } = authClient.useSession();
  if (data === null) {
    return null;
  }
  const { name } = data.user;
  const reach = (tokens['size-control-lg'] - tokens['size-control-sm']) / 2;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('label', { name })}
      onPress={() => router.push('/account')}
      style={{ padding: reach, margin: -reach }}
      testID="account"
    >
      <Avatar name={name} />
    </Pressable>
  );
}
