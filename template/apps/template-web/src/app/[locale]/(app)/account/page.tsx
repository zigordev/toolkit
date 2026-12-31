import { PageHeader } from '@zigordev/ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { requireUser } from '../../../../lib/auth.ts';
import { pageMetadata } from '../../page-metadata.ts';
import { AccountActions } from './account-actions.client.tsx';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('account');
  return pageMetadata(t('title'));
}

export default async function Account() {
  const user = await requireUser('/account');
  const t = await getTranslations('account');
  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('who', { name: user.name, email: user.email })}
      />
      <AccountActions />
    </>
  );
}
