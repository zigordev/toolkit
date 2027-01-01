import { describe, expect, it } from 'vitest';
import { linksIn, markupOf as render } from '../../../../../test/markup.tsx';
import { asHtml, textsIn } from '../../../../../test/texts.ts';
import { defaultLocale } from '../../../../i18n/locales.ts';
import type { AddressValue } from '../../../../lib/paths.ts';
import ResetPassword from './page.tsx';

const t = textsIn(defaultLocale);
const text = (value: string) => asHtml(value);

interface Address {
  readonly token?: AddressValue;
  readonly next?: AddressValue;
  readonly error?: AddressValue;
}

const pageFor = async (address: Address) =>
  render(await ResetPassword({ searchParams: Promise.resolve(address) }));

describe('the page that the reset link opens', () => {
  it('asks for a new password of 15 to 128 characters', async () => {
    const html = await pageFor({ token: 'from-the-link' });

    expect(html).toContain(
      `<h1 class="ds-sign-in-frame__title">${text(t('resetPassword.title'))}</h1>`
    );
    expect(html).toContain('name="password"');
    expect(html).toContain('autoComplete="new-password"');
    expect(html).toContain(text(t('resetPassword.passwordHint', { min: 15, max: 128 })));
    expect(html).toContain('minLength="15"');
    expect(html).toContain('maxLength="128"');
    expect(html).not.toContain('from-the-link');
  });

  it.each([
    ['says that it no longer works', { error: 'INVALID_TOKEN' }],
    ['brings no token', {}],
    ['brings an empty token', { token: '' }],
    ['brings two tokens', { token: ['one', 'two'] }],
  ])('offers a new link when the old one %s', async (_what, address) => {
    const html = await pageFor(address);

    expect(html).toContain(text(t('resetPassword.oldLink')));
    expect(html).toContain(`href="/forgot-password">${text(t('resetPassword.newLink'))}</a>`);
    expect(html).not.toContain('name="password"');
  });

  it('keeps the page that a person asked for on the way to a new link', async () => {
    const address = { error: 'INVALID_TOKEN', next: '/notes?status=open' };

    expect(linksIn(await pageFor(address))).toEqual([
      '/',
      '/forgot-password?next=%2Fnotes%3Fstatus%3Dopen',
    ]);
  });
});
