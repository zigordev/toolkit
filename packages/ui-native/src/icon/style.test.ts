import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { iconStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('iconStyles', () => {
  it('draws an icon 20 points square by default, as the web does', () => {
    const look = iconStyles(light, { size: 'md' });

    expect(look.side).toBe(light['size-icon-md']);
    expect(look.box).toEqual({
      width: light['size-icon-md'],
      height: light['size-icon-md'],
      flexShrink: 0,
    });
  });

  it('takes the small and the large icon sizes of the tokens', () => {
    expect(iconStyles(light, { size: 'sm' }).side).toBe(light['size-icon-sm']);
    expect(iconStyles(light, { size: 'lg' }).side).toBe(light['size-icon-lg']);
  });

  it('draws in the text colour unless its control gives another, as the web draws in the current colour', () => {
    expect(iconStyles(light, { size: 'md' }).color).toBe(light['color-fg-default']);
    expect(iconStyles(light, { size: 'md', color: '#ffffff' }).color).toBe('#ffffff');
  });

  it('takes the dark text colour in dark mode', () => {
    expect(iconStyles(dark, { size: 'md' }).color).toBe(dark['color-fg-default']);
  });
});
