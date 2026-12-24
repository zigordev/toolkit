import { Alert, Button, PageHeader, useTokens } from '@zigordev/ui-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { api } from '../src/api-client.native';
import { authClient } from '../src/auth-client.native';
import { showsFailure } from '../src/failure';
import { Actions, Body } from '../src/screen.native';

export default function Home() {
  const t = useTranslations();
  const tokens = useTokens();
  const hello = api.useQuery('get', '/api/v1/hello');
  const session = authClient.useSession();
  return (
    <SafeAreaView
      style={{
        flex: 1,
        gap: tokens['space-4'],
        padding: tokens['space-6'],
        backgroundColor: tokens['color-bg-page'],
      }}
    >
      <PageHeader title={t('home.title')} />
      {showsFailure(hello) ? (
        <>
          <Alert tone="danger" testID="api-down">
            {t('home.apiDown')}
          </Alert>
          <Actions>
            <Button
              variant="soft"
              loading={hello.isFetching}
              onPress={() => void hello.refetch()}
              testID="retry"
            >
              {t('failure.retry')}
            </Button>
          </Actions>
        </>
      ) : (
        <Body testID="greeting">{hello.data?.message ?? ''}</Body>
      )}
      <Actions>
        <Button
          onPress={() =>
            router.push(
              session.data === null
                ? { pathname: '/sign-in', params: { next: '/notes' } }
                : '/notes'
            )
          }
          testID="notes"
        >
          {t('home.notes')}
        </Button>
        <Button
          variant="outline"
          tone="neutral"
          onPress={() => router.push(session.data === null ? '/sign-in' : '/account')}
          testID="account"
        >
          {t('home.account')}
        </Button>
      </Actions>
    </SafeAreaView>
  );
}
