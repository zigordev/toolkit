import { firstLanguage } from '../../../template/apps/template-api/src/product.ts';
import { defaultLocale } from '../../../template/apps/template-web/src/i18n/locales.ts';

if (defaultLocale !== 'es' || firstLanguage !== 'es') {
  throw new Error('This run has the template with English first, and it should have Spanish first');
}
