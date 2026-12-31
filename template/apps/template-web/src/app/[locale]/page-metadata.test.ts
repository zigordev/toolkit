import { describe, expect, it } from 'vitest';
import { testLocale } from '../../../test/locale.ts';
import { textsIn } from '../../../test/texts.ts';
import { locales } from '../../i18n/locales.ts';
import { pageMetadata } from './page-metadata.ts';

const pages = [
  ['/sign-in', 'signIn.title', () => import('./(sign-in)/sign-in/page.tsx')],
  ['/sign-up', 'signUp.title', () => import('./(sign-in)/sign-up/page.tsx')],
  ['/two-factor', 'twoFactor.title', () => import('./(sign-in)/two-factor/page.tsx')],
  [
    '/forgot-password',
    'forgotPassword.title',
    () => import('./(sign-in)/forgot-password/page.tsx'),
  ],
  ['/reset-password', 'resetPassword.title', () => import('./(sign-in)/reset-password/page.tsx')],
  ['/notes', 'notes.title', () => import('./(app)/notes/page.tsx')],
  ['/notes/new', 'notes.newTitle', () => import('./(app)/notes/new/page.tsx')],
  ['/account', 'account.title', () => import('./(app)/account/page.tsx')],
  ['a missing page', 'notFound.title', () => import('./(app)/not-found.tsx')],
] as const;

const cases = pages.flatMap(([page, key, load]) =>
  locales.map((locale) => ({ page, key, load, locale }))
);

describe('the title of a page', () => {
  it('names the page first, and then the product', async () => {
    expect(await pageMetadata('Your notes')).toEqual({ title: 'Your notes — Template' });
  });

  it.each(cases)('says what $page is, in $locale', async ({ key, load, locale }) => {
    testLocale.current = locale;
    const t = textsIn(locale);
    const { generateMetadata } = await load();

    expect(await generateMetadata()).toEqual({ title: `${t(key)} — ${t('app.name')}` });
  });
});
