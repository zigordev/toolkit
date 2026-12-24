import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { buttonStyles } from '../button/style.ts';
import { numberStepperStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('numberStepperStyles', () => {
  it('writes the number large, bold and centred, with figures of one width', () => {
    const { input, group } = numberStepperStyles(light, {
      size: 'md',
      focused: false,
      disabled: false,
    });

    expect(input.fontSize).toBe(light['font-size-xl']);
    expect(input.fontWeight).toBe(light['font-weight-bold']);
    expect(input.fontVariant).toEqual(['tabular-nums']);
    expect(input.textAlign).toBe('center');
    expect(input.minWidth).toBe(light['size-control-lg']);
    expect(input.borderColor).toBe('transparent');
    expect(group.gap).toBe(light['space-2']);
  });

  it('gives the buttons and the number a touch of 48 points in both sizes, with room at the ends', () => {
    for (const size of ['md', 'sm'] as const) {
      const { group, input, inputHitSlop, button } = numberStepperStyles(light, {
        size,
        focused: false,
        disabled: false,
      });
      const pressable = buttonStyles(light, {
        variant: 'outline',
        tone: 'neutral',
        size: button,
        iconOnly: true,
        disabled: false,
        pressed: false,
      });

      expect(group.minHeight).toBe(48);
      expect(Number(group.paddingHorizontal ?? 0)).toBe(pressable.hitSlop);
      expect(Number(group.marginHorizontal ?? 0) + Number(group.paddingHorizontal ?? 0)).toBe(0);
      expect(light[`size-control-${button}`] + 2 * pressable.hitSlop).toBe(48);
      expect(Number(input.minHeight) + 2 * inputHitSlop).toBe(48);
    }
  });

  it('keeps the buttons of the small size at 40 points and the number at 32', () => {
    const { button, input } = numberStepperStyles(light, {
      size: 'sm',
      focused: false,
      disabled: false,
    });

    expect(button).toBe('md');
    expect(input.minHeight).toBe(light['size-control-sm']);
  });

  it('sets the small size in the field text, semibold', () => {
    const { input } = numberStepperStyles(light, { size: 'sm', focused: false, disabled: false });

    expect(input.fontSize).toBe(light['font-size-field']);
    expect(input.fontWeight).toBe(light['font-weight-semibold']);
    expect(input.minHeight).toBe(light['size-control-sm']);
  });

  it('rings the number while it is typed, and greys it out when disabled', () => {
    const focused = numberStepperStyles(light, { size: 'md', focused: true, disabled: false });
    const disabled = numberStepperStyles(light, { size: 'md', focused: false, disabled: true });

    expect(focused.input.borderColor).toBe(light['color-focus-ring']);
    expect(focused.input.borderWidth).toBe(light['focus-width']);
    expect(disabled.input.color).toBe(light['color-fg-disabled']);
    expect(disabled.placeholder).toBe(light['color-fg-muted']);
  });

  it('takes the dark colours in dark mode', () => {
    expect(
      numberStepperStyles(dark, { size: 'md', focused: false, disabled: false }).input.color
    ).toBe(dark['color-fg-default']);
  });
});
