import { describe, expect, it } from 'vitest';
import { codeLength, codeOf } from './code.ts';

describe('codeOf', () => {
  it('keeps a code of six digits as it is', () => {
    expect(codeLength).toBe(6);
    expect(codeOf('048213')).toBe('048213');
  });

  it('drops what is not a digit, such as the space in a pasted code', () => {
    expect(codeOf('048 213')).toBe('048213');
    expect(codeOf('Code: 04-82-13')).toBe('048213');
  });

  it('stops at six digits, even when the phone fills the code in twice', () => {
    expect(codeOf('048213048213')).toBe('048213');
  });

  it('keeps a code that is still being typed', () => {
    expect(codeOf('')).toBe('');
    expect(codeOf('04')).toBe('04');
  });
});
