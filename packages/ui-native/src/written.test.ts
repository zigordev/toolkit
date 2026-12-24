import { createElement, Fragment } from 'react';
import { describe, expect, it } from 'vitest';
import { isWords } from './written.ts';

function Badge() {
  return null;
}

describe('isWords', () => {
  it('takes a string, a number and a bigint as words', () => {
    expect(isWords('Spain – Italy')).toBe(true);
    expect(isWords('')).toBe(true);
    expect(isWords(117)).toBe(true);
    expect(isWords(BigInt(117))).toBe(true);
  });

  it('takes words mixed with values as words, as JSX passes them in an array', () => {
    expect(isWords(['The run stopped at ', '21:40', '.'])).toBe(true);
    expect(isWords(['Round ', 31, ' of ', 38])).toBe(true);
  });

  it('takes a fragment of words as words, alone or inside an array', () => {
    expect(isWords(createElement(Fragment, null, 'Round ', 31))).toBe(true);
    expect(isWords(createElement(Fragment, null, 'Saved'))).toBe(true);
    expect(isWords(['Matchday ', createElement(Fragment, { key: 'of' }, 12, ' of ', 38)])).toBe(
      true
    );
  });

  it('skips what React draws as nothing among the words', () => {
    expect(isWords(['Saved', false, null, undefined])).toBe(true);
    expect(isWords(createElement(Fragment, null, 'Saved', false))).toBe(true);
  });

  it('leaves an element as it is, alone or among words', () => {
    expect(isWords(createElement(Badge))).toBe(false);
    expect(isWords(['Saved ', createElement(Badge, { key: 'badge' })])).toBe(false);
    expect(isWords(createElement(Fragment, null, 'Saved ', createElement(Badge)))).toBe(false);
  });

  it('leaves nothing as nothing, even in an array or a fragment', () => {
    expect(isWords(null)).toBe(false);
    expect(isWords(undefined)).toBe(false);
    expect(isWords(false)).toBe(false);
    expect(isWords([])).toBe(false);
    expect(isWords([null, false])).toBe(false);
    expect(isWords(createElement(Fragment))).toBe(false);
  });
});
