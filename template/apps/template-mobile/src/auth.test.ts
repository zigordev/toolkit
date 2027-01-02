import { describe, expect, it } from 'vitest';
import { appOriginOf, authNamesOf, newPasswordType } from './auth';

describe('authNamesOf', () => {
  it('uses the scheme, which is the name of the product, for the cookies and the storage too', () => {
    expect(authNamesOf('template')).toEqual({
      scheme: 'template',
      cookiePrefix: 'template',
      storagePrefix: 'template',
    });
  });

  it('takes the first scheme when app.json names several', () => {
    expect(authNamesOf(['notes', 'notes-beta']).scheme).toBe('notes');
  });

  it('refuses an app.json without a scheme', () => {
    expect(() => authNamesOf(undefined)).toThrow(/scheme in app\.json/);
    expect(() => authNamesOf('')).toThrow(/scheme in app\.json/);
    expect(() => authNamesOf([])).toThrow(/scheme in app\.json/);
  });
});

describe('appOriginOf', () => {
  it('names the app to the API, which then writes a code into its emails', () => {
    expect(appOriginOf(authNamesOf('template'))).toBe('template://');
  });
});

describe('newPasswordType', () => {
  it('asks the iPhone for a strong password once a domain confirms the app', () => {
    expect(
      newPasswordType(['applinks:notes.example.com', 'webcredentials:notes.example.com'])
    ).toBe('newPassword');
  });

  it('leaves the password to the person without such a domain, as the iPhone offers none then', () => {
    expect(newPasswordType(undefined)).toBe('password');
    expect(newPasswordType([])).toBe('password');
    expect(newPasswordType(['applinks:notes.example.com'])).toBe('password');
  });
});
