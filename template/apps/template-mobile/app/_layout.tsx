import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, useTokens } from '@zigordev/ui-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { IntlProvider } from 'use-intl';
import { deviceLocale } from '../src/locale';
import { messages } from '../src/messages';
import { showWhileOpen } from '../src/push-device.native';
import { createQueryClient } from '../src/query-client';

showWhileOpen();

function Screens() {
  const tokens = useTokens();
  return (
    <Stack
      screenOptions={{
        title: '',
        headerStyle: { backgroundColor: tokens['color-bg-page'] },
        headerTintColor: tokens['color-fg-default'],
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: tokens['color-bg-page'] },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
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
        <ThemeProvider>
          <StatusBar style="auto" />
          <Screens />
        </ThemeProvider>
      </QueryClientProvider>
    </IntlProvider>
  );
}
