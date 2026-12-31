import { Button, StartFrame } from '@zigordev/ui-native';
import { Redirect, router } from 'expo-router';
import { useTranslations } from 'use-intl';
import { AppBrand } from '../src/brand.native';
import { Picture } from '../src/picture.native';
import { mainScreen } from '../src/routes';
import { Screen } from '../src/screen.native';
import { useSessionView } from '../src/session-view.native';

export default function Start() {
  const t = useTranslations('front');
  const view = useSessionView();

  if (view === 'signed-in') {
    return <Redirect href={mainScreen} />;
  }
  if (view === 'waiting') {
    return <Screen />;
  }
  return (
    <StartFrame
      logo={<AppBrand />}
      media={<Picture />}
      title={t('title')}
      description={t('description')}
      actions={
        <>
          <Button size="lg" onPress={() => router.push('/sign-up')} testID="start-sign-up">
            {t('signUp')}
          </Button>
          <Button
            size="lg"
            variant="outline"
            tone="neutral"
            onPress={() => router.push('/sign-in')}
            testID="start-sign-in"
          >
            {t('signIn')}
          </Button>
        </>
      }
    />
  );
}
