import { LinkButton, PageHeader } from '@zigordev/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '../../../lib/link.ts';
import { type AddressValue, localPath, withNext } from '../../../lib/paths.ts';
import styles from '../layout.module.css';
import { SignUpForm } from './sign-up-form.client.tsx';

export const dynamic = 'force-dynamic';

interface SignUpProps {
  readonly searchParams: Promise<{ readonly next?: AddressValue }>;
}

export default async function SignUp({ searchParams }: SignUpProps) {
  const next = localPath((await searchParams).next);
  const t = await getTranslations('signUp');
  return (
    <>
      <PageHeader title={t('title')} />
      <SignUpForm next={next} />
      <p className={styles.actions}>
        {t('haveAccount')}
        <LinkButton render={<Link href={withNext('/sign-in', next)} />} variant="ghost" size="sm">
          {t('signIn')}
        </LinkButton>
      </p>
    </>
  );
}
