import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { otherLocale } from '../../../test/locale.ts';
import { cleanup, render } from '../../../test/render.tsx';
import { textsIn } from '../../../test/texts.ts';
import { defaultLocale, type Locale } from '../../i18n/locales.ts';
import { Languages } from './language-selector.client.tsx';

const route = vi.hoisted(() => ({ pathname: '/', search: new URLSearchParams() }));

vi.mock('../../i18n/navigation.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  usePathname: () => route.pathname,
  useSearchParams: () => route.search,
}));

afterEach(() => {
  cleanup();
  route.pathname = '/';
  route.search = new URLSearchParams();
});

function propsIn(locale: Locale) {
  const t = textsIn(locale);
  return {
    locale,
    label: t('language.label'),
    names: { en: t('language.en'), es: t('language.es') },
  };
}

async function open(locale: Locale) {
  const t = textsIn(locale);
  await userEvent.click(
    page.getByRole('button', { name: `${t('language.label')} ${t(`language.${locale}`)}` })
  );
  const menu = page.getByRole('menu', { name: t('language.label') });
  await expect.element(menu).toBeVisible();
  await expect.element(menu).toHaveFocus();
  return menu;
}

function followedLinks() {
  const followed: string[] = [];
  const stay = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (link !== null) {
      followed.push(link.getAttribute('href') ?? '');
      event.preventDefault();
    }
  };
  document.addEventListener('click', stay);
  return { followed, stop: () => document.removeEventListener('click', stay) };
}

describe('the language selector', () => {
  it('links each language to the same page in that language, with what the address asks for', async () => {
    route.pathname = '/notes';
    route.search = new URLSearchParams({ status: 'open' });
    const t = textsIn(defaultLocale);
    await render(<Languages {...propsIn(defaultLocale)} />);

    const menu = await open(defaultLocale);

    const first = menu.getByRole('menuitem', { name: t(`language.${defaultLocale}`) });
    await expect.element(first).toHaveAttribute('href', '/notes?status=open');
    await expect.element(first).toHaveAttribute('aria-current', 'page');
    const other = menu.getByRole('menuitem', { name: t(`language.${otherLocale}`) });
    await expect.element(other).toHaveAttribute('href', `/${otherLocale}/notes?status=open`);
    await expect.element(other).toHaveAttribute('hreflang', otherLocale);
    await expect.element(other).not.toHaveAttribute('aria-current');
    await expect
      .element(other.getByText(t(`language.${otherLocale}`)))
      .toHaveAttribute('lang', otherLocale);

    const links = followedLinks();
    await userEvent.click(other);
    links.stop();

    expect(links.followed).toEqual([`/${otherLocale}/notes?status=open`]);
    await expect.element(menu).not.toBeInTheDocument();
  });

  it('lists the first language first, and goes back to it from the other one with the keyboard', async () => {
    const t = textsIn(otherLocale);
    await render(<Languages {...propsIn(otherLocale)} />, otherLocale);

    const menu = await open(otherLocale);

    const current = menu.getByRole('menuitem', { name: t(`language.${otherLocale}`) });
    await expect.element(current).toHaveAttribute('href', `/${otherLocale}`);
    await expect.element(current).toHaveAttribute('aria-current', 'page');
    const links = followedLinks();
    await userEvent.keyboard('{Home}{Enter}');
    links.stop();

    expect(links.followed).toEqual(['/']);
  });
});
