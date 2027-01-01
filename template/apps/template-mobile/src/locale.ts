import { defaultLocale, type Locale, locales } from '../../template-web/src/i18n/locales';

export { defaultLocale, type Locale, locales };

export function pickLocale(preferred: readonly string[]): Locale {
  for (const tag of preferred) {
    const language = tag.toLowerCase().split(/[-_]/)[0];
    const found = locales.find((locale) => locale === language);
    if (found !== undefined) {
      return found;
    }
  }
  return defaultLocale;
}

export function deviceLocale(): Locale {
  return pickLocale([Intl.DateTimeFormat().resolvedOptions().locale]);
}

export function webPath(path: string, locale: Locale): string {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}
