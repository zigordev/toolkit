import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '../../../../lib/link.ts';
import { type AddressValue, localPath, withNext } from '../../../../lib/paths.ts';
import { pageMetadata } from '../../page-metadata.ts';
import { Frame } from '../frame.tsx';
import { SignUpForm } from './sign-up-form.client.tsx';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('signUp');
  return pageMetadata(t('title'));
}

interface SignUpProps {
  readonly searchParams: Promise<{ readonly next?: AddressValue }>;
}

export default async function SignUp({ searchParams }: SignUpProps) {
  const next = localPath((await searchParams).next);
  const t = await getTranslations('signUp');
  return (
    <Frame
      title={t('title')}
      foot={
        <>
          {t('haveAccount')} <Link href={withNext('/sign-in', next)}>{t('signIn')}</Link>
        </>
      }
    >
      <SignUpForm next={next} />
    </Frame>
  );
}
