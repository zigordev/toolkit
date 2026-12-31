import '@fontsource-variable/mona-sans/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import '@zigordev/ui/ui.css';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { isLocale, timeZone } from '../../i18n/locales.ts';
import { environmentOf, getConfig } from '../../lib/config.ts';
import { modeCookie, modeFrom } from '../../lib/mode.ts';
import { Rum } from './rum.client.tsx';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('app');
  return { title: t('name') };
}

export interface LocaleLayoutProps {
  readonly children: ReactNode;
  readonly params: Promise<{ readonly locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  await connection();
  const messages = await getMessages();
  const mode = modeFrom((await cookies()).get(modeCookie)?.value);
  const config = getConfig();
  return (
    <html lang={locale} data-product="template" data-mode={mode}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages} timeZone={timeZone}>
          {config.RUM_URL === undefined ? null : (
            <Rum
              url={config.RUM_URL}
              app={config.OTEL_SERVICE_NAME}
              version={config.OTEL_SERVICE_VERSION}
              environment={environmentOf(config.OTEL_RESOURCE_ATTRIBUTES)}
            />
          )}
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
