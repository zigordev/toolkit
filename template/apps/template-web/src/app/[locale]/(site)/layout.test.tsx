import { describe, expect, it, vi } from 'vitest';
import { otherLocale, testLocale } from '../../../../test/locale.ts';
import { linksIn, markupOf } from '../../../../test/markup.tsx';
import { asHtml, textsIn } from '../../../../test/texts.ts';
import { defaultLocale } from '../../../i18n/locales.ts';
import SiteLayout from './layout.tsx';

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({ locale: testLocale.current }),
  useRouter: () => ({}),
}));

async function layout(children: string): Promise<string> {
  return markupOf(await SiteLayout({ children }));
}

describe('the frame of the front page', () => {
  it('has a quiet bar with the way to sign in, one main and a foot that names the maker', async () => {
    const t = textsIn(defaultLocale);

    const html = await layout('page');

    expect(html).toContain('<header class="ds-top-bar" data-line="false" data-width="page">');
    expect(html).toContain(`aria-label="${asHtml(t('app.home'))}"`);
    expect(html).toContain('class="ds-language-selector__trigger"');
    expect(html).toContain(`href="/sign-in">${asHtml(t('signIn.title'))}</a>`);
    expect(html).toContain(
      '<main id="main" tabindex="-1" class="ds-app-shell__main">page</main><div class="ds-app-shell__foot"><footer class="ds-site-foot">'
    );
    expect(html).toContain(`height="20"/>${asHtml(t('app.name'))}</div>`);
    expect(html).toContain('<a href="https://cv.zigordev.com">zigordev</a>');
    expect(html).not.toContain('ds-app-nav');
    expect(linksIn(html)).toEqual(['#main', '/', '/sign-in', 'https://cv.zigordev.com']);
  });

  it('keeps the language in its links, and speaks it', async () => {
    testLocale.current = otherLocale;
    const t = textsIn(otherLocale);

    const html = await layout('page');

    expect(linksIn(html)).toEqual([
      '#main',
      `/${otherLocale}`,
      `/${otherLocale}/sign-in`,
      'https://cv.zigordev.com',
    ]);
    expect(html).toContain(`>${asHtml(t('signIn.title'))}</a>`);
    expect(html).toContain(
      t.markup('app.madeBy', { link: (name) => `<a href="https://cv.zigordev.com">${name}</a>` })
    );
  });
});
