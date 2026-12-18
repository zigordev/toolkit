import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { checkboxGroupColumns, checkboxGroupStyles, checkboxStyles } from './style.ts';

const tokens = nativeTokens.default.light;

describe('checkboxStyles', () => {
  it('fills a checked box with the accent, and leaves an empty one as a field', () => {
    const checked = checkboxStyles(tokens, { checked: true, disabled: false });
    const empty = checkboxStyles(tokens, { checked: false, disabled: false });

    expect(checked.box.backgroundColor).toBe(tokens['color-accent-solid']);
    expect(checked.mark.color).toBe(tokens['color-accent-on']);
    expect(empty.box.backgroundColor).toBe(tokens['color-bg-field']);
    expect(empty.box.borderColor).toBe(tokens['color-border-field']);
  });

  it('makes the row a touch target of at least 44 points, with the box on the first line', () => {
    const { row, box, label } = checkboxStyles(tokens, { checked: false, disabled: false });
    const line = Number(label.lineHeight);

    expect(row.minHeight).toBe(tokens['size-control-lg']);
    expect(line + 2 * Number(row.paddingVertical)).toBe(tokens['size-control-lg']);
    expect(Number(row.minHeight)).toBeGreaterThanOrEqual(44);
    expect(Number(box.marginTop) * 2 + tokens['size-icon-md']).toBe(line);
  });

  it('greys a disabled box and its label out', () => {
    const disabled = checkboxStyles(tokens, { checked: true, disabled: true });

    expect(disabled.box.backgroundColor).toBe(tokens['color-bg-disabled']);
    expect(disabled.mark.color).toBe(tokens['color-fg-disabled']);
    expect(disabled.label.color).toBe(tokens['color-fg-disabled']);
  });
});

describe('checkboxGroupStyles', () => {
  const phone = 343;
  const tablet = 704;

  it('stacks the options with no gap, as each row is already a 48-point target', () => {
    const styles = checkboxGroupStyles(tokens, { columns: 1, width: phone });

    expect(styles.options).toEqual({});
    expect(styles.option).toEqual({});
  });

  it('sets two columns side by side only where each is at least a medium column wide', () => {
    const wide = checkboxGroupStyles(tokens, { columns: 2, width: tablet });

    expect(checkboxGroupColumns(tokens, { columns: 2, width: tablet })).toBe(2);
    expect(wide.options.flexDirection).toBe('row');
    expect(wide.options.flexWrap).toBe('wrap');
    expect(wide.options.columnGap).toBe(tokens['space-4']);
    expect(wide.option.width).toBe((tablet - tokens['space-4']) / 2);
  });

  it('falls back to one column on a phone, and before the group knows its width', () => {
    expect(checkboxGroupColumns(tokens, { columns: 2, width: phone })).toBe(1);
    expect(checkboxGroupColumns(tokens, { columns: 2, width: 0 })).toBe(1);
    expect(checkboxGroupColumns(tokens, { columns: 1, width: tablet })).toBe(1);
    expect(checkboxGroupStyles(tokens, { columns: 2, width: phone }).option).toEqual({});
  });

  it('switches to two columns at exactly two medium columns and the gap between them', () => {
    const edge = 2 * tokens['size-column-md'] + tokens['space-4'];

    expect(checkboxGroupColumns(tokens, { columns: 2, width: edge })).toBe(2);
    expect(checkboxGroupColumns(tokens, { columns: 2, width: edge - 1 })).toBe(1);
  });

  it('writes the label, the description and the error as a form field does', () => {
    const styles = checkboxGroupStyles(tokens, { columns: 1, width: phone });

    expect(styles.label.color).toBe(tokens['color-fg-default']);
    expect(styles.label.fontSize).toBe(tokens['font-size-sm']);
    expect(styles.label.fontWeight).toBe(tokens['font-weight-medium']);
    expect(styles.label.marginBottom).toBe(tokens['space-1']);
    expect(styles.description.color).toBe(tokens['color-fg-muted']);
    expect(styles.error.color).toBe(tokens['color-danger-text']);
    expect(styles.notes.gap).toBe(tokens['space-1']);
  });
});
