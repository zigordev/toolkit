import { describe, expect, it } from 'vitest';
import app from '../app.json';
import { defaultLocale, deviceLocale, locales, pickLocale, webPath } from './locale';

describe('pickLocale', () => {
  it('takes the first language the app speaks, whatever the region', () => {
    expect(pickLocale(['es-ES'])).toBe('es');
    expect(pickLocale(['fr-FR', 'es_MX', 'en-GB'])).toBe('es');
    expect(pickLocale(['EN-us'])).toBe('en');
  });

  it('falls back to the first language for one that the app does not speak', () => {
    expect(pickLocale(['de-DE'])).toBe(defaultLocale);
    expect(pickLocale([])).toBe(defaultLocale);
  });
});

describe('deviceLocale', () => {
  it('reads the language of the device', () => {
    expect(locales).toContain(deviceLocale());
  });
});

describe('the languages in app.json', () => {
  it('name every language of the app, or an iPhone in Spanish gets it in English', () => {
    expect(app.expo.ios.infoPlist.CFBundleLocalizations).toEqual([...locales]);
  });
});

describe('webPath', () => {
  it('names a page of the web app as the web app does, in the language of the phone', () => {
    const [first, other] = locales;

    expect(webPath('/notes', first)).toBe('/notes');
    expect(webPath('/reset-password', other)).toBe(`/${other}/reset-password`);
  });
});
