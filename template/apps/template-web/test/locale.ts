import { defaultLocale, type Locale, locales } from '../src/i18n/locales.ts';

export const testLocale: { current: Locale } = { current: defaultLocale };

export const otherLocale: Locale = locales[1];
