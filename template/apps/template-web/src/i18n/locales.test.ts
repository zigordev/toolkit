import { describe, expect, it } from 'vitest';
import project from '../../project.inlang/settings.json' with { type: 'json' };
import { defaultLocale, isLocale, locales } from './locales.ts';

describe('isLocale', () => {
  it('knows English and Spanish, by their short tags, and nothing else', () => {
    expect(isLocale('en')).toBe(true);
    expect(isLocale('es')).toBe(true);
    expect(isLocale('es-ES')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
    expect(isLocale(7)).toBe(false);
  });
});

describe('defaultLocale', () => {
  it('is the first language of the list, the one that translations start from', () => {
    expect(defaultLocale).toBe(locales[0]);
    expect(project.locales).toEqual([...locales]);
    expect(project.baseLocale).toBe(defaultLocale);
  });
});
