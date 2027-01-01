import { afterEach, describe, expect, it, vi } from 'vitest';
import { otherLocale } from '../../test/locale.ts';
import { defaultLocale } from '../i18n/locales.ts';
import { go, localized, pageLocale } from './navigate.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

function onAPageIn(lang: string): void {
  vi.stubGlobal('document', { documentElement: { lang } });
}

describe('go', () => {
  it('loads the page at the path in full', () => {
    const assign = vi.fn();
    vi.stubGlobal('window', { location: { assign } });

    go('/notes');

    expect(assign).toHaveBeenCalledWith('/notes');
  });

  it("loads it in the page's language", () => {
    const assign = vi.fn();
    vi.stubGlobal('window', { location: { assign } });
    onAPageIn(otherLocale);

    go('/account');

    expect(assign).toHaveBeenCalledWith(`/${otherLocale}/account`);
  });
});

describe('localized', () => {
  it("puts the page's language in front of a path, and leaves the first language without one", () => {
    onAPageIn(otherLocale);
    expect(localized('/')).toBe(`/${otherLocale}`);
    expect(localized('/sign-in?next=%2Fnotes')).toBe(`/${otherLocale}/sign-in?next=%2Fnotes`);

    onAPageIn(defaultLocale);
    expect(localized('/notes')).toBe('/notes');
  });
});

describe('pageLocale', () => {
  it('reads the language of the page, and takes the first one when the app does not know it', () => {
    onAPageIn(otherLocale);
    expect(pageLocale()).toBe(otherLocale);

    onAPageIn('fr');
    expect(pageLocale()).toBe(defaultLocale);
  });
});
