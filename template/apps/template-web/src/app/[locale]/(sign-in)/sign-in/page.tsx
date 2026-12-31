import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { redirect } from '../../../../i18n/navigation.ts';
import { getNextAuth } from '../../../../lib/auth.ts';
import { Link } from '../../../../lib/link.ts';
import { type AddressValue, localPath, withNext } from '../../../../lib/paths.ts';
import { pageMetadata } from '../../page-metadata.ts';
import { Frame } from '../frame.tsx';
import { SignInForm } from './sign-in-form.client.tsx';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('signIn');
  return pageMetadata(t('title'));
}

interface SignInProps {
  readonly searchParams: Promise<{ readonly next?: AddressValue }>;
}

export default async function SignIn({ searchParams }: SignInProps) {
  const next = localPath((await searchParams).next);
  if ((await getNextAuth().getUser()) !== null) {
    redirect({ href: next, locale: await getLocale() });
  }
  const app = await getTranslations('app');
  const t = await getTranslations('signIn');
  return (
    <Frame
      title={t('heading', { product: app('name') })}
      foot={
        <>
          {t('noAccount')} <Link href={withNext('/sign-up', next)}>{t('signUp')}</Link>
        </>
      }
    >
      <SignInForm next={next} />
    </Frame>
  );
}
