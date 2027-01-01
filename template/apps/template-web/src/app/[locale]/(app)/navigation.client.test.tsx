import type { ComponentPropsWithRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { otherLocale } from '../../../../test/locale.ts';
import { cleanup, render } from '../../../../test/render.tsx';
import { textsIn } from '../../../../test/texts.ts';
import { defaultLocale, type Locale } from '../../../i18n/locales.ts';
import { Navigation } from './navigation.client.tsx';

const route = vi.hoisted(() => ({ pathname: '/notes' }));

vi.mock('../../../i18n/navigation.ts', () => ({ usePathname: () => route.pathname }));
vi.mock('../../../lib/link.ts', () => ({
  Link: (props: ComponentPropsWithRef<'a'>) => <a {...props} data-next-link="" />,
}));

afterEach(() => {
  cleanup();
});

function placesIn(locale: Locale) {
  const t = textsIn(locale);
  return {
    label: t('nav.label'),
    places: [
      { href: '/notes', label: t('nav.notes'), icon: 'notebook-pen' },
      { href: '/account', label: t('nav.account'), icon: 'circle-user' },
    ] as const,
  };
}

describe('the main navigation', () => {
  it('marks the place of the page shown, deeper pages included, with links of the router', async () => {
    route.pathname = '/notes/01938c2e-0000-7000-8000-0000000000aa';
    const { label, places } = placesIn(defaultLocale);
    const t = textsIn(defaultLocale);

    await render(<Navigation label={label} places={places} />);

    const nav = page.getByRole('navigation', { name: t('nav.label') });
    await expect.element(nav).toBeVisible();
    const notes = nav.getByRole('link', { name: t('nav.notes') });
    await expect.element(notes).toHaveAttribute('aria-current', 'page');
    await expect.element(notes).toHaveAttribute('href', '/notes');
    await expect.element(notes).toHaveAttribute('data-next-link');
    await expect
      .element(nav.getByRole('link', { name: t('nav.account') }))
      .not.toHaveAttribute('aria-current');
  });

  it('marks no place on a page that belongs to none, in the other language too', async () => {
    route.pathname = '/no-such-page';
    const { label, places } = placesIn(otherLocale);
    const t = textsIn(otherLocale);

    await render(<Navigation label={label} places={places} />, otherLocale);

    const nav = page.getByRole('navigation', { name: t('nav.label') });
    for (const place of ['nav.notes', 'nav.account'] as const) {
      await expect
        .element(nav.getByRole('link', { name: t(place) }))
        .not.toHaveAttribute('aria-current');
    }
  });
});
