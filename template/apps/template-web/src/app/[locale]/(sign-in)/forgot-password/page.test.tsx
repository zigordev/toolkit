import { describe, expect, it } from 'vitest';
import { linksIn, markupOf as render } from '../../../../../test/markup.tsx';
import { asHtml, textsIn } from '../../../../../test/texts.ts';
import { defaultLocale } from '../../../../i18n/locales.ts';
import type { AddressValue } from '../../../../lib/paths.ts';
import ForgotPassword from './page.tsx';

const t = textsIn(defaultLocale);
const text = (value: string) => asHtml(value);
const pageFor = async (next?: AddressValue) =>
  render(await ForgotPassword({ searchParams: Promise.resolve({ next }) }));

describe('the page for a forgotten password', () => {
  it('asks for the email address on the card, and leads back to sign-in', async () => {
    const html = await pageFor();

    expect(html).toContain(
      `<h1 class="ds-sign-in-frame__title">${text(t('forgotPassword.title'))}</h1>`
    );
    const order = [
      '<div class="ds-sign-in-frame__card">',
      `<p>${text(t('forgotPassword.about'))}</p>`,
      'name="email"',
      `>${text(t('forgotPassword.submit'))}</button>`,
      `<p class="ds-sign-in-frame__foot">${text(t('forgotPassword.remembered'))} <a href="/sign-in">${text(t('forgotPassword.signIn'))}</a></p>`,
    ].map((part) => html.indexOf(part));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((one, other) => one - other));
  });

  it('keeps the page that a person asked for, and never one of another site', async () => {
    expect(linksIn(await pageFor('/notes?status=open'))).toEqual([
      '/',
      '/sign-in?next=%2Fnotes%3Fstatus%3Dopen',
    ]);
    expect(linksIn(await pageFor('//evil.example'))).toEqual(['/', '/sign-in?next=%2F']);
  });
});
