import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { type CodeInputLook, codeInputStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const base: CodeInputLook = {
  width: 343,
  filled: 0,
  focused: false,
  invalid: false,
  disabled: false,
};

describe('codeInputStyles', () => {
  it('draws six field boxes, a little taller than they are wide', () => {
    const { boxes, frame } = codeInputStyles(light, base);

    expect(boxes).toHaveLength(6);
    for (const box of boxes) {
      expect(box.width).toBe(light['size-control-lg']);
      expect(box.height).toBe(light['size-control-lg'] + light['space-2']);
      expect(box.borderColor).toBe(light['color-border-field']);
      expect(box.borderWidth).toBe(light['border-width-hairline']);
      expect(box.borderRadius).toBe(light['radius-field']);
      expect(box.backgroundColor).toBe(light['color-bg-field']);
    }
    expect(frame.gap).toBe(light['space-2']);
    expect(frame.direction).toBe('ltr');
  });

  it('writes each digit large and semibold', () => {
    const { digit } = codeInputStyles(light, base);

    expect(digit.fontSize).toBe(light['font-size-2xl']);
    expect(digit.fontWeight).toBe(light['font-weight-semibold']);
    expect(digit.color).toBe(light['color-fg-default']);
  });

  it('marks the box the next digit goes into while the field has focus', () => {
    const { boxes } = codeInputStyles(light, { ...base, focused: true, filled: 2 });

    expect(boxes[2]?.borderColor).toBe(light['color-focus-ring']);
    expect(boxes[2]?.borderWidth).toBe(light['focus-width']);
    expect(boxes.filter((box) => box.borderColor === light['color-focus-ring'])).toHaveLength(1);
  });

  it('keeps the mark on the last box once the code is complete', () => {
    const { boxes } = codeInputStyles(light, { ...base, focused: true, filled: 6 });

    expect(boxes[5]?.borderColor).toBe(light['color-focus-ring']);
  });

  it('marks no box while the field has no focus', () => {
    const { boxes } = codeInputStyles(light, { ...base, filled: 3 });

    expect(boxes.every((box) => box.borderColor === light['color-border-field'])).toBe(true);
  });

  it('draws every box in danger for a wrong code, the marked one thicker', () => {
    const { boxes } = codeInputStyles(light, { ...base, invalid: true, focused: true, filled: 1 });

    expect(boxes.every((box) => box.borderColor === light['color-danger-border-strong'])).toBe(
      true
    );
    expect(boxes[1]?.borderWidth).toBe(light['focus-width']);
    expect(boxes[0]?.borderWidth).toBe(light['border-width-hairline']);
  });

  it('greys a disabled field out and marks nothing', () => {
    const { boxes, digit } = codeInputStyles(light, { ...base, disabled: true, focused: true });

    expect(boxes.every((box) => box.backgroundColor === light['color-bg-disabled'])).toBe(true);
    expect(boxes.every((box) => box.borderColor === light['color-border-subtle'])).toBe(true);
    expect(digit.color).toBe(light['color-fg-disabled']);
  });

  it('takes smaller boxes where six large ones do not fit, as on a narrow phone', () => {
    const needed = 6 * light['size-control-lg'] + 5 * light['space-2'];
    const narrow = codeInputStyles(light, { ...base, width: needed - 1 });
    const fits = codeInputStyles(light, { ...base, width: needed });

    expect(narrow.boxes[0]?.width).toBe(light['size-control-md']);
    expect(narrow.frame.gap).toBe(light['space-1']);
    expect(narrow.digit.fontSize).toBe(light['font-size-xl']);
    expect(fits.boxes[0]?.width).toBe(light['size-control-lg']);
  });

  it('starts large, before the field knows its width', () => {
    expect(codeInputStyles(light, { ...base, width: 0 }).boxes[0]?.width).toBe(
      light['size-control-lg']
    );
  });

  it('lays the field that takes the code over the boxes', () => {
    const { control } = codeInputStyles(light, base);

    expect(control.position).toBe('absolute');
    expect([control.top, control.right, control.bottom, control.left]).toEqual([0, 0, 0, 0]);
  });

  it('hides its text in a clear white, as Android draws a text in `transparent` in black', () => {
    expect(codeInputStyles(light, base).control.color).toBe('#ffffff00');
    expect(codeInputStyles(dark, base).control.color).toBe('#ffffff00');
  });

  it('takes the dark colours in dark mode', () => {
    expect(codeInputStyles(dark, base).boxes[0]?.backgroundColor).toBe(dark['color-bg-field']);
  });
});
