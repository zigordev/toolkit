import { describe, expect, it } from 'vitest';
import { firstLanguage } from './apps/template-api/src/product.ts';
import { defaultLocale } from './apps/template-web/src/i18n/locales.ts';

describe('the first language', () => {
  it('is the same in the web app and in the API, which writes emails in it', () => {
    expect(firstLanguage).toBe(defaultLocale);
  });
});
