'use client';

import { Button } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import { Frame } from './(sign-in)/frame.tsx';
import SignInLayout from './(sign-in)/layout.tsx';
import { PageTitle } from './page-title.tsx';

export default function Failure({ retry }: { readonly retry: () => void }) {
  const t = useTranslations('failure');
  return (
    <SignInLayout>
      <PageTitle>{t('title')}</PageTitle>
      <Frame title={t('title')}>
        <p>{t('text')}</p>
        <Button onClick={retry}>{t('retry')}</Button>
      </Frame>
    </SignInLayout>
  );
}
