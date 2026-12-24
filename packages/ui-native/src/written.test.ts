import { createElement, Fragment, type ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { isWords, ownText } from './written.ts';

function Badge() {
  return null;
}

function Text() {
  return null;
}

function isText(element: ReactElement): boolean {
  return element.type === Text;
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

describe('isWords with a check for elements that sit inside words', () => {
  it('takes a lone Text as words', () => {
    expect(isWords(createElement(Text, null, 'round 30'), isText)).toBe(true);
  });

  it('takes words mixed with a Text as words, in an array or a fragment', () => {
    expect(
      isWords(['Ana approved ', createElement(Text, { key: 'round' }, 'round 30'), '.'], isText)
    ).toBe(true);
    expect(
      isWords(
        createElement(Fragment, null, 'Ana approved ', createElement(Text, null, 'round 30'), '.'),
        isText
      )
    ).toBe(true);
  });

  it('leaves an element that is not a Text as it is, alone or among words and Texts', () => {
    expect(isWords(createElement(Badge), isText)).toBe(false);
    expect(
      isWords(
        ['Saved ', createElement(Text, { key: 'when' }, 'now'), createElement(Badge, { key: 'b' })],
        isText
      )
    ).toBe(false);
  });

  it('takes no element as words without the check', () => {
    expect(isWords(createElement(Text, null, 'round 30'))).toBe(false);
    expect(isWords(['Ana approved ', createElement(Text, { key: 'round' }, 'round 30')])).toBe(
      false
    );
  });
});

describe('ownText', () => {
  const part = { color: '#1f282a', fontSize: 15 };

  it('gives a lone Text the look of the part, under its own style', () => {
    const own = { fontWeight: '600' as const };
    expect(ownText({ style: own }, part, {})).toEqual({ style: [part, own] });
    expect(ownText({}, part, {})).toEqual({ style: [part, undefined] });
  });

  it('gives it the other props of the part, such as one line for a pill', () => {
    expect(ownText({}, part, { numberOfLines: 1 })).toEqual({
      numberOfLines: 1,
      style: [part, undefined],
    });
  });

  it('keeps the props the Text sets itself, such as its own lines or its role', () => {
    expect(
      ownText({ numberOfLines: 2, accessibilityRole: 'header' }, part, { numberOfLines: 1 })
    ).toEqual({ numberOfLines: 2, accessibilityRole: 'header', style: [part, undefined] });
  });
});
