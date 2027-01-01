import { describe, expect, it, vi } from 'vitest';
import { testLocale } from '../../../../test/locale.ts';
import { linksIn, markupOf } from '../../../../test/markup.tsx';
import { asHtml, textsIn } from '../../../../test/texts.ts';
import { defaultLocale } from '../../../i18n/locales.ts';
import Failure from '../error.tsx';
import SignInLayout from './layout.tsx';

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  usePathname: () => '/sign-in',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({ locale: testLocale.current }),
  useRouter: () => ({}),
}));

describe('the frame of the sign-in pages', () => {
  it('has a bar with nothing but the languages, and one main', () => {
    const html = markupOf(<SignInLayout>page</SignInLayout>);

    expect(html).toContain(
      '<header class="ds-top-bar" data-line="false"><div class="ds-top-bar__start"></div><div class="ds-top-bar__end"><button '
    );
    expect(html).toContain('class="ds-language-selector__trigger"');
    expect(html).toContain('<main id="main" tabindex="-1" class="ds-app-shell__main">page</main>');
    expect(linksIn(html)).toEqual(['#main']);
  });
});

describe('the page for a failure outside the app', () => {
  it('says that something went wrong on a card, and offers to try again', () => {
    const t = textsIn(defaultLocale);

    const html = markupOf(<Failure retry={() => undefined} />);

    expect(html).toContain(
      `<h1 class="ds-sign-in-frame__title">${asHtml(t('failure.title'))}</h1>`
    );
    expect(html).toContain(`<p>${asHtml(t('failure.text'))}</p>`);
    expect(html).toContain(`>${asHtml(t('failure.retry'))}</button>`);
    expect(linksIn(html)).toEqual(['#main', '/']);
  });
});
