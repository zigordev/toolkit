import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { type AddressValue, localPath } from '../../../../lib/paths.ts';
import { pageMetadata } from '../../page-metadata.ts';
import { Frame } from '../frame.tsx';
import { OldLink } from './old-link.tsx';
import { ResetPasswordForm } from './reset-password-form.client.tsx';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('resetPassword');
  return pageMetadata(t('title'));
}

interface ResetPasswordProps {
  readonly searchParams: Promise<{
    readonly token?: AddressValue;
    readonly next?: AddressValue;
  }>;
}

export default async function ResetPassword({ searchParams }: ResetPasswordProps) {
  const { token, next: asked } = await searchParams;
  const next = localPath(asked);
  const t = await getTranslations('resetPassword');
  return (
    <Frame title={t('title')}>
      {typeof token === 'string' && token !== '' ? (
        <ResetPasswordForm token={token} next={next} />
      ) : (
        <OldLink next={next} />
      )}
    </Frame>
  );
}
