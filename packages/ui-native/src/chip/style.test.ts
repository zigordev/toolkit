import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { type ChipLook, chipGroupStyles, chipStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const base: ChipLook = { checked: false, disabled: false, pressed: false };

describe('chipStyles', () => {
  it('draws a clear pill with a hairline and the default text', () => {
    const { chip, label } = chipStyles(light, base);

    expect(chip.borderRadius).toBe(light['radius-full']);
    expect(chip.borderColor).toBe(light['color-border-default']);
    expect(chip.backgroundColor).toBe('transparent');
    expect(label.color).toBe(light['color-fg-default']);
    expect(label.fontWeight).toBe(light['font-weight-semibold']);
    expect(label.fontSize).toBe(light['font-size-sm']);
  });

  it("fills a chosen chip with the accent's soft fill and accent text", () => {
    const { chip, label } = chipStyles(light, { ...base, checked: true });

    expect(chip.backgroundColor).toBe(light['color-accent-soft']);
    expect(chip.borderColor).toBe(light['color-accent-border-strong']);
    expect(label.color).toBe(light['color-accent-text']);
  });

  it('takes the hover colours of the web while pressed', () => {
    expect(chipStyles(light, { ...base, pressed: true }).chip.backgroundColor).toBe(
      light['color-bg-hover']
    );
    expect(chipStyles(light, { ...base, checked: true, pressed: true }).chip.backgroundColor).toBe(
      light['color-accent-soft-hover']
    );
  });

  it('greys a disabled chip out, chosen or not, and ignores a press', () => {
    const resting = chipStyles(light, { ...base, disabled: true, pressed: true });
    const chosen = chipStyles(light, { checked: true, disabled: true, pressed: true });

    expect(resting.chip.backgroundColor).toBe('transparent');
    expect(resting.chip.borderColor).toBe(light['color-border-subtle']);
    expect(resting.label.color).toBe(light['color-fg-disabled']);
    expect(chosen.chip.backgroundColor).toBe(light['color-bg-disabled']);
    expect(chosen.label.color).toBe(light['color-fg-disabled']);
  });

  it('gives every chip a touch of 48 points', () => {
    const { chip, hitSlop } = chipStyles(light, base);

    expect(chip.minHeight).toBe(light['size-control-md']);
    expect(Number(chip.minHeight) + 2 * hitSlop).toBe(48);
    expect(Number(chip.minWidth) + 2 * hitSlop).toBe(48);
  });

  it('sets an avatar 8 points from the edge of the chip, and any other lead 13', () => {
    const { chip, lead, avatar } = chipStyles(light, base);
    const inset = Number(chip.paddingHorizontal) + Number(chip.borderWidth);

    expect(inset + Number(avatar.marginStart)).toBe(8);
    expect(lead.marginStart).toBeUndefined();
    expect(inset).toBe(13);
  });

  it('takes the dark colours in dark mode', () => {
    expect(chipStyles(dark, { ...base, checked: true }).chip.backgroundColor).toBe(
      dark['color-accent-soft']
    );
  });
});

describe('chipGroupStyles', () => {
  it('wraps the chips with room for their touch on every side, without moving them', () => {
    const { group, chips, label } = chipGroupStyles(light);
    const { hitSlop } = chipStyles(light, base);

    expect(chips.flexDirection).toBe('row');
    expect(chips.flexWrap).toBe('wrap');
    expect(chips.gap).toBe(light['space-2']);
    expect(2 * hitSlop).toBeLessThanOrEqual(Number(chips.gap));
    expect(chips.paddingVertical).toBe(hitSlop);
    expect(chips.paddingHorizontal).toBe(hitSlop);
    expect(chips.marginHorizontal).toBe(-hitSlop);
    expect(group.paddingHorizontal).toBe(hitSlop);
    expect(group.marginHorizontal).toBe(-hitSlop);
    expect(label.fontWeight).toBe(light['font-weight-medium']);
    expect(Number(label.marginBottom) + Number(chips.paddingVertical)).toBe(light['space-1']);
  });
});
