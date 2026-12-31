import { LinkButton } from '@zigordev/ui';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '../../lib/link.ts';
import { Languages } from './language-selector.client.tsx';
import { Logo } from './logo.tsx';

export function HomeLink() {
  const t = useTranslations('app');
  return (
    <LinkButton render={<Link href="/" />} variant="ghost" tone="neutral" aria-label={t('home')}>
      <Logo size={24} />
      {t('name')}
    </LinkButton>
  );
}

export function LanguageChoice() {
  const locale = useLocale();
  const t = useTranslations('language');
  return <Languages locale={locale} label={t('label')} names={{ en: t('en'), es: t('es') }} />;
}

export function SignInLink() {
  const t = useTranslations('signIn');
  return (
    <LinkButton render={<Link href="/sign-in" />} variant="ghost" size="sm">
      {t('title')}
    </LinkButton>
  );
}
