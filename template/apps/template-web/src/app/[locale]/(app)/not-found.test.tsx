import { NextIntlClientProvider } from 'next-intl';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { otherLocale, testLocale } from '../../../../test/locale.ts';
import { asHtml, textsIn } from '../../../../test/texts.ts';
import { defaultLocale } from '../../../i18n/locales.ts';
import { messagesOf } from '../../../i18n/messages.ts';
import Failure from './error.tsx';
import NotFound from './not-found.tsx';

describe('the pages for a missing page and a failure', () => {
  it('say the page does not exist, and lead to the start page, in the chosen language', async () => {
    testLocale.current = otherLocale;
    const t = textsIn(otherLocale);

    const html = renderToStaticMarkup(
      <NextIntlClientProvider
        locale={otherLocale}
        messages={messagesOf(otherLocale)}
        timeZone="UTC"
      >
        {await NotFound()}
      </NextIntlClientProvider>
    );

    expect(html).toContain(`<title>${asHtml(t('notFound.title'))} — Template</title>`);
    expect(html).toContain(`<h1 class="ds-page-header__title">${asHtml(t('notFound.title'))}</h1>`);
    expect(html).toContain(
      `<p class="ds-page-header__description">${asHtml(t('notFound.text'))}</p>`
    );
    expect(html).toContain(`href="/${otherLocale}"`);
  });

  it('say that something went wrong, and offer to try again', () => {
    const t = textsIn(defaultLocale);

    const html = renderToStaticMarkup(
      <NextIntlClientProvider
        locale={defaultLocale}
        messages={messagesOf(defaultLocale)}
        timeZone="UTC"
      >
        <Failure retry={() => undefined} />
      </NextIntlClientProvider>
    );

    expect(html).toContain(`<title>${asHtml(t('failure.title'))} — Template</title>`);
    expect(html).toContain(`<h1 class="ds-page-header__title">${asHtml(t('failure.title'))}</h1>`);
    expect(html).toContain(
      `<p class="ds-page-header__description">${asHtml(t('failure.text'))}</p>`
    );
    expect(html).toContain(`>${asHtml(t('failure.retry'))}</button>`);
  });
});
