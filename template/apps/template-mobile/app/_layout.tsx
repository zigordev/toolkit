import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, TopBar, useTokens } from '@zigordev/ui-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { View } from 'react-native';
import { IntlProvider, useTranslations } from 'use-intl';
import { AccountButton } from '../src/account-button.native';
import { AppBrand } from '../src/brand.native';
import { deviceLocale } from '../src/locale';
import { messages } from '../src/messages';
import { useOpening } from '../src/opening.native';
import { PhoneAppCheck } from '../src/phone-app.native';
import { ownColours } from '../src/product';
import { showWhileOpen } from '../src/push-device.native';
import { createQueryClient } from '../src/query-client';

showWhileOpen();

const withBrand = {
  headerTitle: () => <AppBrand />,
  headerTitleAlign: 'center',
} as const;

function Screens() {
  const t = useTranslations();
  const tokens = useTokens();
  const animation = useOpening();
  return (
    <Stack
      screenOptions={{
        headerTitle: () => <View />,
        headerStyle: { backgroundColor: tokens['color-bg-page'] },
        headerTintColor: tokens['color-fg-default'],
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: tokens['color-bg-page'] },
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: t('app.name'), headerShown: false, animation: 'fade' }}
      />
      <Stack.Screen name="sign-in" options={{ title: t('signIn.title'), ...withBrand }} />
      <Stack.Screen name="sign-up" options={{ title: t('signUp.title'), ...withBrand }} />
      <Stack.Screen
        name="forgot-password"
        options={{ title: t('forgotPassword.title'), ...withBrand }}
      />
      <Stack.Screen name="two-factor" options={{ title: t('twoFactor.title'), ...withBrand }} />
      <Stack.Screen name="account" options={{ title: t('account.title') }} />
      <Stack.Screen name="delete-account" options={{ title: t('account.delete') }} />
      <Stack.Screen
        name="notes/index"
        options={{
          title: t('notes.title'),
          header: () => <TopBar start={<AppBrand />} end={<AccountButton />} />,
          animation,
        }}
      />
      <Stack.Screen name="notes/new" options={{ title: t('notes.newTitle') }} />
      <Stack.Screen name="notes/[noteId]" options={{ title: '' }} />
      <Stack.Screen name="parts" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [client] = useState(createQueryClient);
  const locale = deviceLocale();
  return (
    <IntlProvider
      locale={locale}
      messages={messages[locale]}
      timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone}
    >
      <QueryClientProvider client={client}>
        <ThemeProvider {...ownColours}>
          <StatusBar style="auto" />
          <PhoneAppCheck>
            <Screens />
          </PhoneAppCheck>
        </ThemeProvider>
      </QueryClientProvider>
    </IntlProvider>
  );
}
