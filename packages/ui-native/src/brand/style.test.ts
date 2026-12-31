import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { brandStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('brandStyles', () => {
  it('sets the name in semibold beside the logo, and lets a long one give way', () => {
    const { brand, name } = brandStyles(light, 'md');
    expect(brand.flexDirection).toBe('row');
    expect(brand.alignItems).toBe('center');
    expect(brand.gap).toBe(light['space-2']);
    expect(name.fontWeight).toBe(light['font-weight-semibold']);
    expect([brand.flexShrink, brand.minWidth, name.flexShrink]).toEqual([1, 0, 1]);
  });

  it('writes the name larger in a header than in a bar', () => {
    expect(brandStyles(light, 'md').name.fontSize).toBe(light['font-size-lg']);
    expect(brandStyles(light, 'sm').name.fontSize).toBe(light['font-size-md']);
  });

  it('takes the dark colours in dark mode', () => {
    expect(brandStyles(dark, 'md').name.color).toBe(dark['color-fg-default']);
  });
});
