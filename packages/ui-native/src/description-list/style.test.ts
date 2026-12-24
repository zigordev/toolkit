import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { lineHeight } from '../theme.ts';
import {
  descriptionForm,
  descriptionItemStyles,
  descriptionLabelWidth,
  descriptionListStyle,
  descriptionPlaceStyle,
  sideBySideFrom,
} from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const hairline = light['border-width-hairline'];
const subtle = light['color-border-subtle'];

describe('descriptionForm', () => {
  it('keeps rows at every width', () => {
    expect(descriptionForm('rows', 390)).toBe('rows');
    expect(descriptionForm('rows', 1200)).toBe('rows');
  });

  it('sets columns as a label column and a value column below 840 points', () => {
    expect(sideBySideFrom).toBe(840);
    expect(descriptionForm('columns', 390)).toBe('table');
    expect(descriptionForm('columns', 839)).toBe('table');
  });

  it('sets the facts side by side from 840 points, as the web does from 52.5rem', () => {
    expect(descriptionForm('columns', 840)).toBe('side-by-side');
  });
});

describe('descriptionLabelWidth', () => {
  it('gives the labels at least 80 points', () => {
    expect(descriptionLabelWidth(light, 0)).toBe(light['space-20']);
    expect(descriptionLabelWidth(light, 41.5)).toBe(80);
  });

  it('widens to the widest label, rounded up so that it stays on one line', () => {
    expect(descriptionLabelWidth(light, 96.2)).toBe(97);
  });
});

describe('descriptionListStyle', () => {
  it('adds nothing around rows', () => {
    expect(descriptionListStyle(light, 'rows')).toEqual({});
  });

  it('opens the table with a hairline', () => {
    expect(descriptionListStyle(light, 'table')).toEqual({
      borderTopWidth: hairline,
      borderTopColor: subtle,
    });
  });

  it('sets the facts in one row between two hairlines', () => {
    expect(descriptionListStyle(light, 'side-by-side')).toEqual({
      flexDirection: 'row',
      paddingVertical: light['space-4'],
      borderTopWidth: hairline,
      borderTopColor: subtle,
      borderBottomWidth: hairline,
      borderBottomColor: subtle,
    });
  });
});

describe('descriptionPlaceStyle', () => {
  it('draws a hairline between rows, and none above the first or room below the last', () => {
    expect(descriptionPlaceStyle(light, 'rows', { first: false, last: false })).toEqual({
      paddingTop: light['space-2'],
      paddingBottom: light['space-2'],
      borderTopWidth: hairline,
      borderTopColor: subtle,
    });
    expect(descriptionPlaceStyle(light, 'rows', { first: true, last: false })).toMatchObject({
      paddingTop: 0,
      borderTopWidth: 0,
    });
    expect(descriptionPlaceStyle(light, 'rows', { first: false, last: true }).paddingBottom).toBe(
      0
    );
  });

  it('closes every row of the table with a hairline, the last one too', () => {
    for (const place of [
      { first: true, last: false },
      { first: false, last: true },
    ]) {
      expect(descriptionPlaceStyle(light, 'table', place)).toEqual({
        paddingVertical: light['space-3'],
        borderBottomWidth: hairline,
        borderBottomColor: subtle,
      });
    }
  });

  it('gives each fact side by side an equal share, split from the one before by a hairline', () => {
    const second = descriptionPlaceStyle(light, 'side-by-side', { first: false, last: true });
    expect(second).toEqual({
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      paddingLeft: light['space-5'],
      paddingRight: light['space-5'],
      borderLeftWidth: hairline,
      borderLeftColor: subtle,
    });
    expect(
      descriptionPlaceStyle(light, 'side-by-side', { first: true, last: false })
    ).toMatchObject({ paddingLeft: 0, borderLeftWidth: 0 });
  });
});

describe('descriptionItemStyles', () => {
  const small = light['font-size-sm'];
  const body = light['font-size-md'];
  const snug = light['font-line-height-snug'];
  const normal = light['font-line-height-normal'];

  it('sets the label at the start of a row and the value at its end, on one baseline', () => {
    const styles = descriptionItemStyles(light, { form: 'rows', total: false, labelWidth: 80 });
    expect(styles.item).toEqual({
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      rowGap: light['space-1'],
      columnGap: light['space-4'],
    });
    expect(styles.label).toEqual({ flexShrink: 1, minWidth: 0 });
    expect(styles.value).toEqual({ flexShrink: 1, minWidth: 0 });
  });

  it('writes the label small and muted, and the value in the text of the page with even figures', () => {
    const styles = descriptionItemStyles(light, { form: 'rows', total: false, labelWidth: 80 });
    expect(styles.labelText).toEqual({
      color: light['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, snug),
    });
    expect(styles.valueText).toEqual({
      color: light['color-fg-default'],
      fontSize: body,
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(body, snug),
    });
  });

  it('sets a total row in semibold, its label in the text colour too', () => {
    const styles = descriptionItemStyles(light, { form: 'rows', total: true, labelWidth: 80 });
    expect(styles.labelText).toMatchObject({
      color: light['color-fg-default'],
      fontWeight: light['font-weight-semibold'],
    });
    expect(styles.valueText.fontWeight).toBe(light['font-weight-semibold']);
  });

  it('starts every value of the table at one edge, after the widest label', () => {
    const styles = descriptionItemStyles(light, { form: 'table', total: false, labelWidth: 97 });
    expect(styles.item).toEqual({
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: light['space-3'],
    });
    expect(styles.label).toEqual({ minWidth: 97, flexShrink: 0 });
    expect(styles.value).toEqual({ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 });
  });

  it('writes the values of columns in medium, with more room between lines', () => {
    for (const form of ['table', 'side-by-side'] as const) {
      const styles = descriptionItemStyles(light, { form, total: false, labelWidth: 80 });
      expect(styles.valueText.fontWeight).toBe(light['font-weight-medium']);
      expect(styles.valueText.lineHeight).toBe(lineHeight(body, normal));
      expect(styles.labelText.lineHeight).toBe(lineHeight(small, normal));
    }
  });

  it('puts the label over the value when the facts stand side by side', () => {
    const styles = descriptionItemStyles(light, {
      form: 'side-by-side',
      total: false,
      labelWidth: 80,
    });
    expect(styles.item).toEqual({ gap: light['space-1'] });
    expect(styles.label).toEqual({});
    expect(styles.value).toEqual({});
  });

  it('takes its colours from the dark tokens in dark', () => {
    const styles = descriptionItemStyles(dark, { form: 'rows', total: false, labelWidth: 80 });
    expect(styles.labelText.color).toBe(dark['color-fg-muted']);
    expect(styles.valueText.color).toBe(dark['color-fg-default']);
    expect(descriptionListStyle(dark, 'table').borderTopColor).toBe(dark['color-border-subtle']);
  });
});
