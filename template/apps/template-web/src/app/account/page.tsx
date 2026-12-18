import { PageHeader } from '@zigordev/ui';
import { getTranslations } from 'next-intl/server';
import { getNextAuth } from '../../lib/auth.ts';
import { AccountActions } from './account-actions.client.tsx';

export const dynamic = 'force-dynamic';

export default async function Account() {
  const user = await getNextAuth().requireUser('/account');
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
