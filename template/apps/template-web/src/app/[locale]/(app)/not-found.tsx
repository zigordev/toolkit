import { LinkButton, PageHeader } from '@zigordev/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '../../../lib/link.ts';
import { pageMetadata } from '../page-metadata.ts';
import { PageTitle } from '../page-title.tsx';
import styles from './layout.module.css';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notFound');
  return pageMetadata(t('title'));
}

export default async function NotFound() {
  const t = await getTranslations('notFound');
  return (
    <>
      <PageTitle>{t('title')}</PageTitle>
      <PageHeader title={t('title')} description={t('text')} />
      <div className={styles.actions}>
        <LinkButton render={<Link href="/" />} variant="outline" tone="neutral">
          {t('home')}
        </LinkButton>
      </div>
    </>
  );
}
