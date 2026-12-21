import { describe, expect, it } from 'vitest';
import { initialsOf } from './initials.ts';

describe('initialsOf', () => {
  it('takes the first letters of the first and the last word, as the web does', () => {
    expect(initialsOf('Ada Lovelace')).toBe('AL');
    expect(initialsOf('Ada')).toBe('A');
    expect(initialsOf('  maría   josé  garcía ')).toBe('MG');
  });

  it('keeps accents and letters outside the basic plane whole', () => {
    expect(initialsOf('émile zola')).toBe('ÉZ');
    expect(initialsOf('𝔄da Lovelace')).toBe('𝔄L');
  });

  it('gives nothing for a name of spaces', () => {
    expect(initialsOf('   ')).toBe('');
  });
});
