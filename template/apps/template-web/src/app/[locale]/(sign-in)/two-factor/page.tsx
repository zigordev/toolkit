import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { type AddressValue, localPath } from '../../../../lib/paths.ts';
import { pageMetadata } from '../../page-metadata.ts';
import { Frame } from '../frame.tsx';
import { TwoFactorForm } from './two-factor-form.client.tsx';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('twoFactor');
  return pageMetadata(t('title'));
}

interface TwoFactorProps {
  readonly searchParams: Promise<{ readonly next?: AddressValue }>;
}

export default async function TwoFactor({ searchParams }: TwoFactorProps) {
  const next = localPath((await searchParams).next);
  const t = await getTranslations('twoFactor');
  return (
    <Frame title={t('title')}>
      <TwoFactorForm next={next} />
    </Frame>
  );
}
