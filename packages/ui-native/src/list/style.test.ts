import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { type ListRowLook, listRowStyles, listStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const base: ListRowLook = { current: false, pressed: false, disabled: false };

describe('listStyles', () => {
  it('draws a hairline between rows', () => {
    const { separator } = listStyles(light);

    expect(separator.borderTopWidth).toBe(light['border-width-hairline']);
    expect(separator.borderTopColor).toBe(light['color-border-subtle']);
  });
});

describe('listRowStyles', () => {
  it('makes every row at least 48 points high, with the padding of the web', () => {
    const { row } = listRowStyles(light, base);

    expect(row.minHeight).toBe(light['size-control-lg']);
    expect(Number(row.minHeight)).toBeGreaterThanOrEqual(44);
    expect(row.paddingVertical).toBe(light['space-2']);
    expect(row.paddingHorizontal).toBe(light['space-4']);
    expect(row.gap).toBe(light['space-3']);
    expect(row.backgroundColor).toBe('transparent');
  });

  it('sets the title in semibold, and the detail small and muted under it', () => {
    const { title, detail, text } = listRowStyles(light, base);

    expect(title.fontWeight).toBe(light['font-weight-semibold']);
    expect(title.color).toBe(light['color-fg-default']);
    expect(detail.fontSize).toBe(light['font-size-sm']);
    expect(detail.color).toBe(light['color-fg-muted']);
    expect(text.flexGrow).toBe(1);
    expect(text.flexShrink).toBe(1);
  });

  it('sets the value in bold and the place number muted, both with figures of one width', () => {
    const { value, position } = listRowStyles(light, base);

    expect(value.fontWeight).toBe(light['font-weight-bold']);
    expect(value.fontVariant).toEqual(['tabular-nums']);
    expect(position.color).toBe(light['color-fg-muted']);
    expect(position.fontVariant).toEqual(['tabular-nums']);
    expect(position.minWidth).toBe(light['space-5']);
  });

  it('lines the end up in a row, with muted small text', () => {
    const { end, endText } = listRowStyles(light, base);

    expect(end.flexDirection).toBe('row');
    expect(end.gap).toBe(light['space-2']);
    expect(endText.color).toBe(light['color-fg-muted']);
    expect(endText.fontSize).toBe(light['font-size-sm']);
  });

  it('fills a pressed row with the hover colour of the web', () => {
    expect(listRowStyles(light, { ...base, pressed: true }).row.backgroundColor).toBe(
      light['color-bg-hover']
    );
  });

  it("tints the current row with the accent's soft fill, a little stronger while pressed", () => {
    const current = listRowStyles(light, { ...base, current: true });
    const pressed = listRowStyles(light, { ...base, current: true, pressed: true });

    expect(current.row.backgroundColor).toBe(light['color-accent-soft']);
    expect(pressed.row.backgroundColor).toBe(light['color-accent-soft-hover']);
  });

  it('greys a disabled row out and leaves it clear when pressed', () => {
    const disabled = listRowStyles(light, { ...base, disabled: true, pressed: true });

    expect(disabled.row.backgroundColor).toBe('transparent');
    expect(disabled.title.color).toBe(light['color-fg-disabled']);
    expect(disabled.detail.color).toBe(light['color-fg-disabled']);
    expect(disabled.endText.color).toBe(light['color-fg-disabled']);
  });

  it('takes the dark colours in dark mode', () => {
    expect(listRowStyles(dark, { ...base, current: true }).row.backgroundColor).toBe(
      dark['color-accent-soft']
    );
  });
});
