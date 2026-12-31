import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function pageMetadata(page: string): Promise<Metadata> {
  const t = await getTranslations('app');
  return { title: t('pageTitle', { page, product: t('name') }) };
}
