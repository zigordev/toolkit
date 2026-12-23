import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { fieldStyles } from '../text-field/style.ts';
import { lineHeight } from '../theme.ts';
import {
  type SelectLook,
  type SelectOptionLook,
  selectOptionStyles,
  selectRole,
  selectStyles,
} from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const rest: SelectLook = { chosen: true, active: false, invalid: false, disabled: false };
const option: SelectOptionLook = { chosen: false, pressed: false, disabled: false };

describe('selectRole', () => {
  it('is a drop-down list on Android, and a button on iOS, which has no role for one', () => {
    expect(selectRole('android')).toBe('dropdownlist');
    expect(selectRole('ios')).toBe('button');
  });
});

describe('selectStyles', () => {
  it.each([
    ['at rest', {}],
    ['invalid', { invalid: true }],
    ['disabled', { disabled: true }],
  ])('draws the box of a text field, %s', (_, state) => {
    const { control, value } = selectStyles(light, { ...rest, ...state });
    const { input } = fieldStyles(light, {
      focused: false,
      invalid: false,
      disabled: false,
      multiline: false,
      ...state,
    });

    for (const property of [
      'minHeight',
      'paddingHorizontal',
      'borderWidth',
      'borderColor',
      'borderRadius',
      'backgroundColor',
    ] as const) {
      expect(control[property]).toBe(input[property]);
    }
    expect(value.color).toBe(input.color);
    expect(value.fontSize).toBe(input.fontSize);
    expect(value.lineHeight).toBe(input.lineHeight);
  });

  it('stands under the label of a text field, over its description and its error', () => {
    const styles = selectStyles(light, { ...rest, invalid: true });
    const field = fieldStyles(light, {
      focused: false,
      invalid: true,
      disabled: false,
      multiline: false,
    });

    expect(styles.field).toEqual({ ...field.field, ...field.room });
    expect(styles.label).toEqual(field.label);
    expect(styles.description).toEqual(field.description);
    expect(styles.error).toEqual(field.error);
  });

  it('reaches 48 points, as a text field does', () => {
    const { control, controlHitSlop, field } = selectStyles(light, rest);

    expect(Number(control.minHeight) + 2 * controlHitSlop).toBe(48);
    expect(field.paddingBottom).toBe(controlHitSlop);
    expect(field.marginBottom).toBe(-controlHitSlop);
  });

  it('gives the words the room between the lead and the chevron, 8 points apart', () => {
    const { control, lead, value } = selectStyles(light, rest);

    expect(control).toMatchObject({ flexDirection: 'row', alignItems: 'center' });
    expect(control.gap).toBe(light['space-2']);
    expect(lead.flexShrink).toBe(0);
    expect(value).toMatchObject({ flexGrow: 1, flexShrink: 1 });
  });

  it('writes the placeholder in the muted colour, as a text field does', () => {
    expect(selectStyles(light, { ...rest, chosen: false }).value.color).toBe(
      light['color-fg-muted']
    );
    expect(selectStyles(light, rest).value.color).toBe(light['color-fg-default']);
  });

  it('mutes the chevron and an icon in the lead', () => {
    expect(selectStyles(light, rest).iconColor).toBe(light['color-fg-muted']);
    expect(selectStyles(dark, rest).iconColor).toBe(dark['color-fg-muted']);
  });

  it('greys out everything in a disabled field, its placeholder too', () => {
    const disabled = selectStyles(light, { ...rest, disabled: true });

    expect(disabled.iconColor).toBe(light['color-fg-disabled']);
    expect(selectStyles(light, { ...rest, chosen: false, disabled: true }).value.color).toBe(
      light['color-fg-disabled']
    );
  });

  it('takes the colour of a hover while a finger presses it and while its list is open', () => {
    expect(selectStyles(light, { ...rest, active: true }).control.backgroundColor).toBe(
      light['color-bg-hover']
    );
  });
});

describe('selectOptionStyles', () => {
  it('gives each option 48 points of height, as on a touch screen on the web', () => {
    const { row } = selectOptionStyles(light, option);

    expect(row.minHeight).toBe(light['size-control-lg']);
    expect(row.paddingVertical).toBe(light['space-2']);
    expect(row.borderRadius).toBe(light['radius-md']);
  });

  it('lines the check marks up with the title of the sheet', () => {
    const { row, check } = selectOptionStyles(light, option);

    expect(row.paddingHorizontal).toBe(light['space-3']);
    expect(row.marginHorizontal).toBe(-light['space-3']);
    expect(check.width).toBe(light['size-icon-md']);
  });

  it('keeps 12 points after the check mark, and 8 after the lead, as on the web', () => {
    const styles = selectOptionStyles(light, option);

    expect(styles.row.gap).toBe(light['space-3']);
    expect(styles.option.gap).toBe(light['space-2']);
  });

  it('writes the chosen option in semibold, with its check mark in the accent', () => {
    expect(selectOptionStyles(light, { ...option, chosen: true }).label.fontWeight).toBe(
      light['font-weight-semibold']
    );
    expect(selectOptionStyles(light, option).label.fontWeight).toBe(light['font-weight-regular']);
    expect(selectOptionStyles(light, option).checkColor).toBe(light['color-accent-text']);
  });

  it('lets a long label wrap beside its lead', () => {
    const { option: words, lead, label } = selectOptionStyles(light, option);

    expect(words).toMatchObject({ flexGrow: 1, flexShrink: 1 });
    expect(lead.flexShrink).toBe(0);
    expect(label.flexShrink).toBe(1);
    expect(label.fontSize).toBe(light['font-size-field']);
    expect(label.lineHeight).toBe(
      lineHeight(light['font-size-field'], light['font-line-height-snug'])
    );
  });

  it('fills an option under a finger with the colour of a hover', () => {
    expect(selectOptionStyles(light, option).row.backgroundColor).toBe('transparent');
    expect(selectOptionStyles(light, { ...option, pressed: true }).row.backgroundColor).toBe(
      light['color-bg-hover']
    );
  });

  it('greys out an option that cannot be chosen, and mutes the icons of the others', () => {
    const disabled = selectOptionStyles(light, { ...option, disabled: true });

    expect(disabled.label.color).toBe(light['color-fg-disabled']);
    expect(disabled.iconColor).toBe(light['color-fg-disabled']);
    expect(selectOptionStyles(light, option).label.color).toBe(light['color-fg-default']);
    expect(selectOptionStyles(light, option).iconColor).toBe(light['color-fg-muted']);
  });

  it('takes the dark colours in dark mode', () => {
    const styles = selectOptionStyles(dark, option);

    expect(styles.label.color).toBe(dark['color-fg-default']);
    expect(styles.checkColor).toBe(dark['color-accent-text']);
  });
});
