import { Alert, LinkButton } from '@zigordev/ui';
import { useTranslations } from 'next-intl';
import { Link } from '../../../../lib/link.ts';
import { withNext } from '../../../../lib/paths.ts';

export function OldLink({ next }: { readonly next: string }) {
  const t = useTranslations('resetPassword');
  return (
    <>
      <Alert tone="danger">{t('oldLink')}</Alert>
      <LinkButton render={<Link href={withNext('/forgot-password', next)} />}>
        {t('newLink')}
      </LinkButton>
    </>
  );
}
