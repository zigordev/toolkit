import { PageHeader } from '@zigordev/ui';
import { getTranslations } from 'next-intl/server';
import { type AddressValue, localPath } from '../../../lib/paths.ts';
import { TwoFactorForm } from './two-factor-form.client.tsx';

export const dynamic = 'force-dynamic';

interface TwoFactorProps {
  readonly searchParams: Promise<{ readonly next?: AddressValue }>;
}

export default async function TwoFactor({ searchParams }: TwoFactorProps) {
  const next = localPath((await searchParams).next);
  const t = await getTranslations('twoFactor');
  return (
    <>
      <PageHeader title={t('title')} />
      <TwoFactorForm next={next} />
    </>
  );
}
