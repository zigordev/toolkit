'use client';

import { Button, PageHeader } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import { PageTitle } from '../page-title.tsx';
import styles from './layout.module.css';

export default function Failure({ retry }: { readonly retry: () => void }) {
  const t = useTranslations('failure');
  return (
    <>
      <PageTitle>{t('title')}</PageTitle>
      <PageHeader title={t('title')} description={t('text')} />
      <div className={styles.actions}>
        <Button variant="outline" tone="neutral" onClick={retry}>
          {t('retry')}
        </Button>
      </div>
    </>
  );
}
