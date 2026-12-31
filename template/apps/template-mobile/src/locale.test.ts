import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultLocale, deviceLocale, locales, pickLocale, webPath } from './locale';

describe('pickLocale', () => {
  it('takes the first language the app speaks, whatever the region', () => {
    expect(pickLocale(['es-ES'])).toBe('es');
    expect(pickLocale(['fr-FR', 'es_MX', 'en-GB'])).toBe('es');
    expect(pickLocale(['EN-us'])).toBe('en');
  });

  it('falls back to English for a language the app does not speak', () => {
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
    const app = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));
    expect(app.expo.ios.infoPlist.CFBundleLocalizations).toEqual([...locales]);
  });
});

describe('webPath', () => {
  it('names a page of the web app as the web app does, in the language of the phone', () => {
    expect(webPath('/notes', 'en')).toBe('/notes');
    expect(webPath('/reset-password', 'es')).toBe('/es/reset-password');
  });
});
