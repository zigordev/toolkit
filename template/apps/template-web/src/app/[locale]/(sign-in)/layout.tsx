import { AppShell, TopBar } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { LanguageChoice } from '../bar.tsx';

export default function SignInLayout({ children }: { readonly children: ReactNode }) {
  const t = useTranslations('app');
  return (
    <AppShell
      skipLinkLabel={t('skipToContent')}
      topBar={<TopBar line={false} end={<LanguageChoice />} />}
    >
      {children}
    </AppShell>
  );
}
