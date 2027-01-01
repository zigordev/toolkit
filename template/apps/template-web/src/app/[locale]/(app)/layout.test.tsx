import { afterEach, describe, expect, it, vi } from 'vitest';
import { otherLocale, testLocale } from '../../../../test/locale.ts';
import { linksIn, markupOf } from '../../../../test/markup.tsx';
import { asHtml, textsIn } from '../../../../test/texts.ts';
import { defaultLocale } from '../../../i18n/locales.ts';
import AppLayout from './layout.tsx';

const ada = { name: 'Ada Lovelace', email: 'ada@example.com' };

const request = vi.hoisted(() => ({
  mode: undefined as string | undefined,
  user: null as { readonly name: string; readonly email: string } | null,
}));

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  usePathname: () => '/notes',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({ locale: testLocale.current }),
  useRouter: () => ({}),
}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === 'template.mode' && request.mode !== undefined ? { value: request.mode } : undefined,
  }),
}));
vi.mock('../../../lib/auth.ts', () => ({ signedInUser: async () => request.user }));

afterEach(() => {
  request.mode = undefined;
  request.user = null;
});

async function layout(children: string): Promise<string> {
  return markupOf(await AppLayout({ children }));
}

describe("the app's shell", () => {
  it('holds a skip link, a top bar, the main places and one main for someone signed in', async () => {
    request.user = ada;
    const t = textsIn(defaultLocale);

    const html = await layout('page');

    expect(html).toContain(
      `<div class="ds-app-shell"><a class="ds-skip-link" href="#main">${asHtml(t('app.skipToContent'))}</a>`
    );
    expect(html).toContain('<header class="ds-top-bar">');
    expect(html).toContain(`aria-label="${asHtml(t('app.home'))}"`);
    expect(html).toMatch(
      /href="\/"><img class="[^"]+" src="\/icon.svg" alt="" width="24" height="24"\/>/
    );
    expect(html).toContain(`height="24"/>${asHtml(t('app.name'))}</a>`);
    expect(html).not.toContain('ds-command-palette');
    expect(html).not.toContain('role="dialog"');
    expect(html).toContain(`<nav aria-label="${asHtml(t('nav.label'))}" class="ds-app-nav">`);
    expect(html).toContain('<a class="ds-app-nav__link" aria-current="page" href="/notes">');
    expect(html).toContain('<a class="ds-app-nav__link" href="/account">');
    for (const place of ['nav.notes', 'nav.account'] as const) {
      expect(html).toContain(`<span class="ds-app-nav__label">${asHtml(t(place))}</span>`);
    }
    expect(linksIn(html)).toEqual(['#main', '/', '/notes', '/account']);
    expect(html).toMatch(
      /<main id="main" tabindex="-1" class="ds-app-shell__main"><div class="[^"]+">page<\/div><\/main>/
    );
  });

  it('offers the languages in the top bar, with the current one on the button', async () => {
    const t = textsIn(defaultLocale);

    const html = await layout('page');

    expect(html).toMatch(
      /<button type="button"[^>]* aria-haspopup="menu" aria-expanded="false"[^>]* aria-labelledby="(\S+)label \1current" class="ds-language-selector__trigger">/
    );
    expect(html).toContain(`hidden="">${asHtml(t('language.label'))}</span>`);
    expect(html).toContain(
      `class="ds-language-selector__current" lang="${defaultLocale}">${asHtml(t(`language.${defaultLocale}`))}</span>`
    );
    expect(html).not.toContain(asHtml(t(`language.${otherLocale}`)));
    expect(html).not.toContain('role="menu"');
  });

  it('puts the account menu after the language selector for someone signed in', async () => {
    request.user = ada;
    request.mode = 'dark';
    const t = textsIn(defaultLocale);

    const html = await layout('page');

    expect(html).toMatch(
      new RegExp(
        `<button type="button"[^>]* aria-haspopup="menu" aria-expanded="false"[^>]* aria-label="${asHtml(t('accountMenu.label', { name: ada.name }))}" class="ds-account-menu__trigger">`
      )
    );
    expect(html).toContain(
      '<span class="ds-account-menu__avatar" aria-hidden="true" data-initials="AL"></span>'
    );
    const selector = html.indexOf('class="ds-language-selector__trigger"');
    expect(selector).toBeGreaterThan(-1);
    expect(selector).toBeLessThan(html.indexOf('class="ds-account-menu__trigger"'));
    expect(html).not.toContain(ada.email);
    expect(html).not.toContain('role="menu"');
  });

  it('offers the way to sign in, and no places, to someone who is not signed in', async () => {
    const t = textsIn(defaultLocale);

    const html = await layout('page');

    expect(linksIn(html)).toEqual(['#main', '/', '/sign-in']);
    expect(html).toContain(`href="/sign-in">${asHtml(t('signIn.title'))}</a>`);
    expect(html).not.toContain('ds-app-nav');
    expect(html).not.toContain('ds-account-menu');
  });

  it('says it all in the other language when that is chosen, and keeps it in its links', async () => {
    testLocale.current = otherLocale;
    request.user = ada;
    const t = textsIn(otherLocale);

    const html = await layout('page');

    expect(html).toContain(
      `class="ds-language-selector__current" lang="${otherLocale}">${asHtml(t(`language.${otherLocale}`))}</span>`
    );
    expect(html).toContain(`<nav aria-label="${asHtml(t('nav.label'))}" class="ds-app-nav">`);
    expect(html).toContain(`>${asHtml(t('app.skipToContent'))}</a>`);
    expect(linksIn(html)).toEqual([
      '#main',
      `/${otherLocale}`,
      `/${otherLocale}/notes`,
      `/${otherLocale}/account`,
    ]);
  });
});
