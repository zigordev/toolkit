import { createElement, Fragment, type ReactElement, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { isWords, loneText, ownText, writingOf } from './written.ts';

function Badge() {
  return null;
}

function Text() {
  return null;
}

function isText(element: ReactElement): element is ReactElement<{ children?: ReactNode }> {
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

  it('keeps the props of the part that the Text leaves undefined, so a pill stays on one line', () => {
    expect(ownText({ numberOfLines: undefined }, part, { numberOfLines: 1 })).toEqual({
      numberOfLines: 1,
      style: [part, undefined],
    });
  });

  it('gives a title the role of a heading, unless its Text sets a role of its own', () => {
    expect(ownText({}, part, { accessibilityRole: 'header' })).toEqual({
      accessibilityRole: 'header',
      style: [part, undefined],
    });
    expect(ownText({ accessibilityRole: 'link' }, part, { accessibilityRole: 'header' })).toEqual({
      accessibilityRole: 'link',
      style: [part, undefined],
    });
  });
});

describe('writingOf', () => {
  const first = createElement(Text, { key: 'first' }, 'Your plan ends on 2027-01-31.');
  const second = createElement(Text, { key: 'second' }, 'Renew to keep your notes.');

  it('wraps words, words with values, and words mixed with a Text in one Text of the part', () => {
    expect(writingOf('Saved', isText)).toEqual({ kind: 'wrap' });
    expect(writingOf(['Save ', 3, ' drafts'], isText)).toEqual({ kind: 'wrap' });
    expect(writingOf(BigInt(117), isText)).toEqual({ kind: 'wrap' });
    expect(writingOf(['Ana approved ', first, '.'], isText)).toEqual({ kind: 'wrap' });
    expect(writingOf(createElement(Fragment, null, 'Bathroom ', first), isText)).toEqual({
      kind: 'wrap',
    });
  });

  it('sets each of several Texts alone, so each stays a block of its own', () => {
    expect(writingOf([first, second], isText)).toEqual({ kind: 'lone', texts: [first, second] });
    expect(writingOf(createElement(Fragment, null, first, second), isText)).toEqual({
      kind: 'lone',
      texts: [first, second],
    });
  });

  it('sets a Text alone when nothing else beside it draws, in an array or in a fragment', () => {
    expect(writingOf(first, isText)).toEqual({ kind: 'lone', texts: [first] });
    expect(writingOf([first, null], isText)).toEqual({ kind: 'lone', texts: [first] });
    expect(writingOf([undefined, first, false], isText)).toEqual({ kind: 'lone', texts: [first] });
    expect(writingOf(createElement(Fragment, null, first), isText)).toEqual({
      kind: 'lone',
      texts: [first],
    });
    expect(
      writingOf(createElement(Fragment, null, createElement(Fragment, null, first)), isText)
    ).toEqual({ kind: 'lone', texts: [first] });
  });

  it('keeps an element that is not a Text as it is, alone or beside words and Texts', () => {
    const badge = createElement(Badge, { key: 'badge' });
    expect(writingOf(badge, isText)).toEqual({ kind: 'keep' });
    expect(writingOf(['Bathroom ', badge], isText)).toEqual({ kind: 'keep' });
    expect(writingOf([first, badge], isText)).toEqual({ kind: 'keep' });
    expect(writingOf(createElement(Fragment, null, first, badge), isText)).toEqual({
      kind: 'keep',
    });
  });

  it('keeps nothing as it is', () => {
    expect(writingOf(null, isText)).toEqual({ kind: 'keep' });
    expect(writingOf([false, undefined], isText)).toEqual({ kind: 'keep' });
    expect(writingOf(createElement(Fragment), isText)).toEqual({ kind: 'keep' });
  });

  it('keeps a Text as it is without the check for Texts', () => {
    expect(writingOf(first)).toEqual({ kind: 'keep' });
    expect(writingOf(['Saved ', first])).toEqual({ kind: 'keep' });
  });
});

describe('loneText', () => {
  const title = createElement(Text, null, 'Runs');

  it('finds a title that is one Text, alone, in a fragment or beside nothing', () => {
    expect(loneText(title, isText)).toBe(title);
    expect(loneText(createElement(Fragment, null, title), isText)).toBe(title);
    expect(loneText([null, title, false], isText)).toBe(title);
  });

  it('finds none in words, in words with a Text, in two Texts or in another element', () => {
    expect(loneText('Runs', isText)).toBeUndefined();
    expect(loneText(['Run ', title], isText)).toBeUndefined();
    expect(loneText([title, createElement(Text, { key: 'more' }, '42')], isText)).toBeUndefined();
    expect(loneText(createElement(Badge), isText)).toBeUndefined();
  });
});
