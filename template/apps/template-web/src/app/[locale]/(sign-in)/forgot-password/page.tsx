import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '../../../../lib/link.ts';
import { type AddressValue, localPath, withNext } from '../../../../lib/paths.ts';
import { pageMetadata } from '../../page-metadata.ts';
import { Frame } from '../frame.tsx';
import { ForgotPasswordForm } from './forgot-password-form.client.tsx';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('forgotPassword');
  return pageMetadata(t('title'));
}

interface ForgotPasswordProps {
  readonly searchParams: Promise<{ readonly next?: AddressValue }>;
}

export default async function ForgotPassword({ searchParams }: ForgotPasswordProps) {
  const next = localPath((await searchParams).next);
  const t = await getTranslations('forgotPassword');
  return (
    <Frame
      title={t('title')}
      foot={
        <>
          {t('remembered')} <Link href={withNext('/sign-in', next)}>{t('signIn')}</Link>
        </>
      }
    >
      <ForgotPasswordForm next={next} />
    </Frame>
  );
}
