import { Button, StartFrame } from '@zigordev/ui-native';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import * as SplashScreen from 'expo-splash-screen';
import { createContext, type ReactNode, use, useEffect } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { useTranslations } from 'use-intl';
import { api } from './api-client.native';
import { AppBrand } from './brand.native';
import {
  type AnswerMemory,
  type Features,
  keepAnswer,
  lastAnswer,
  questionOf,
  storeOf,
} from './phone-app';
import { Picture } from './picture.native';

const question = questionOf(Constants.expoConfig, Platform.OS);
const store = storeOf(Constants.expoConfig, Platform.OS);

const answerKey = 'phone-app';
const memory: AnswerMemory = {
  read: () => SecureStore.getItem(answerKey),
  write: (text) => SecureStore.setItem(answerKey, text),
};

const nothingKnown: Features = {};
const FeaturesContext = createContext(nothingKnown);

export function useFeatures(): Features {
  return use(FeaturesContext);
}

function TooOld() {
  const t = useTranslations();

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return (
    <StartFrame
      logo={<AppBrand />}
      media={<Picture />}
      title={t('phone.tooOld')}
      description={t('phone.tooOldAbout')}
      actions={
        store === undefined ? undefined : (
          <Button size="lg" onPress={() => void Linking.openURL(store)} testID="update">
            {t('phone.update')}
          </Button>
        )
      }
      testID="too-old"
    />
  );
}

export function PhoneAppCheck({ children }: { readonly children: ReactNode }) {
  const { data: answer, refetch } = api.useQuery(
    'get',
    '/api/v1/phone-app',
    { params: { query: question } },
    { initialData: () => lastAnswer(memory, question.version) }
  );

  useEffect(() => {
    if (answer !== undefined) {
      keepAnswer(memory, question.version, answer);
    }
  }, [answer]);

  useEffect(() => {
    const changes = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refetch({ cancelRefetch: false });
      }
    });
    return () => changes.remove();
  }, [refetch]);

  return answer?.supported === false ? (
    <TooOld />
  ) : (
    <FeaturesContext value={answer?.features ?? nothingKnown}>{children}</FeaturesContext>
  );
}
