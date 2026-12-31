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

describe('webPath', () => {
  it('names a page of the web app as the web app does, in the language of the phone', () => {
    expect(webPath('/notes', 'en')).toBe('/notes');
    expect(webPath('/reset-password', 'es')).toBe('/es/reset-password');
  });
});
