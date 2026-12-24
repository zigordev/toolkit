import { nativeTokens } from '@zigordev/tokens/native';
import { createElement, Fragment } from 'react';
import { describe, expect, it } from 'vitest';
import { lineHeight } from '../theme.ts';
import {
  activityForm,
  activityItemStyles,
  activityPlaceStyle,
  hasKinds,
  showsKinds,
} from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

function Entry({ kind }: { readonly kind?: string }) {
  return kind ?? null;
}

function RunEntry({ run }: { readonly run: string }) {
  return createElement(Entry, { kind: run });
}

describe('hasKinds', () => {
  it('finds a kind on any item of the list', () => {
    expect(
      hasKinds([
        createElement(Entry, { key: 'a' }),
        createElement(Entry, { key: 'b', kind: 'Filled' }),
      ])
    ).toBe(true);
  });

  it('finds a kind on an item inside a fragment', () => {
    expect(
      hasKinds([
        createElement(Entry, { key: 'a' }),
        createElement(
          Fragment,
          { key: 'owner' },
          createElement(Entry),
          createElement(Fragment, null, createElement(Entry, { kind: 'Filled' }))
        ),
      ])
    ).toBe(true);
  });

  it('cannot see a kind that a component of the app gives its item', () => {
    expect(hasKinds([createElement(RunEntry, { key: 'a', run: 'Filled' })])).toBe(false);
  });

  it('finds none in a list without kinds, with an empty one, or with no items', () => {
    expect(
      hasKinds([createElement(Entry, { key: 'a' }), createElement(Entry, { key: 'b', kind: '' })])
    ).toBe(false);
    expect(hasKinds('Marta opened round 31.')).toBe(false);
    expect(hasKinds(null)).toBe(false);
  });
});

describe('showsKinds', () => {
  const wrapped = [
    createElement(RunEntry, { key: 'a', run: 'Filled' }),
    createElement(RunEntry, { key: 'b', run: 'Signal' }),
  ];

  it('shows the kinds that the items hold, before anything is measured', () => {
    expect(showsKinds(createElement(Entry, { kind: 'Filled' }), 0)).toBe(true);
  });

  it('shows the kinds that components of the app give their items, once one has measured itself', () => {
    expect(showsKinds(wrapped, 0)).toBe(false);
    expect(showsKinds(wrapped, 52.5)).toBe(true);
  });

  it('shows none while no item has a kind', () => {
    expect(showsKinds([createElement(Entry, { key: 'a' })], 0)).toBe(false);
  });
});

describe('activityForm', () => {
  it('sets the time and the sentence side by side when no row has a kind', () => {
    expect(activityForm(false, false)).toBe('row');
    expect(activityForm(true, false)).toBe('row');
  });

  it('puts the sentence under the time and the kind on a phone', () => {
    expect(activityForm(false, true)).toBe('stacked');
  });

  it('sets time, kind and sentence side by side from 600 points wide', () => {
    expect(activityForm(true, true)).toBe('row');
  });
});

describe('activityPlaceStyle', () => {
  it('draws a hairline between rows, with room on both sides of it', () => {
    expect(activityPlaceStyle(light, { first: false, last: false })).toEqual({
      paddingTop: light['space-2'],
      paddingBottom: light['space-2'],
      borderTopWidth: light['border-width-hairline'],
      borderTopColor: light['color-border-subtle'],
    });
  });

  it('starts the first row at the top of the list and ends the last at its bottom', () => {
    const first = activityPlaceStyle(light, { first: true, last: false });
    expect(first.paddingTop).toBe(0);
    expect(first.borderTopWidth).toBe(0);
    expect(activityPlaceStyle(light, { first: false, last: true }).paddingBottom).toBe(0);
    expect(activityPlaceStyle(light, { first: true, last: true })).toMatchObject({
      paddingTop: 0,
      paddingBottom: 0,
      borderTopWidth: 0,
    });
  });

  it('takes the hairline from the dark tokens in dark', () => {
    expect(activityPlaceStyle(dark, { first: false, last: false }).borderTopColor).toBe(
      dark['color-border-subtle']
    );
  });
});

describe('activityItemStyles', () => {
  const row = activityItemStyles(light, { form: 'row', timeWidth: 37.33, kindWidth: 64.2 });
  const stacked = activityItemStyles(light, {
    form: 'stacked',
    timeWidth: 37.33,
    kindWidth: 64.2,
  });

  it('writes the time small and muted, with figures of one width', () => {
    const small = light['font-size-sm'];
    expect(row.timeText).toEqual({
      color: light['color-fg-muted'],
      fontSize: small,
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(small, light['font-line-height-snug']),
    });
  });

  it('makes every time as wide as the widest, so the sentences start on one line', () => {
    expect(row.time).toEqual({ minWidth: 38, flexShrink: 0 });
    expect(stacked.time.minWidth).toBe(38);
  });

  it('sets time, kind and sentence on their baseline, 12 points apart', () => {
    expect(row.line).toEqual({
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: light['space-3'],
    });
  });

  it('gives the sentence the rest of the row, and lets it wrap there', () => {
    expect(row.text).toEqual({ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 });
  });

  it('makes every kind as wide as the widest when the kinds stand in a column', () => {
    expect(row.kind).toEqual({ flexDirection: 'row', flexShrink: 0, minWidth: 65 });
  });

  it('puts the sentence under the time and the kind, across the whole row, on a phone', () => {
    expect(stacked.kind.minWidth).toBe(0);
    expect(stacked.text).toEqual({});
    expect(stacked.item).toEqual({ gap: light['space-1'] });
  });

  it('writes the sentence in the text of the page', () => {
    const body = light['font-size-md'];
    expect(row.words).toEqual({
      color: light['color-fg-default'],
      fontSize: body,
      lineHeight: lineHeight(body, light['font-line-height-snug']),
    });
  });

  it('takes its colours from the dark tokens in dark', () => {
    const styles = activityItemStyles(dark, { form: 'row', timeWidth: 0, kindWidth: 0 });
    expect(styles.timeText.color).toBe(dark['color-fg-muted']);
    expect(styles.words.color).toBe(dark['color-fg-default']);
    expect(styles.time.minWidth).toBe(0);
  });
});
