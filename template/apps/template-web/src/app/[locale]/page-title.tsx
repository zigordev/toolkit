import { useTranslations } from 'next-intl';

export function PageTitle({ children }: { readonly children: string }) {
  const t = useTranslations('app');
  return <title>{t('pageTitle', { page: children, product: t('name') })}</title>;
}
