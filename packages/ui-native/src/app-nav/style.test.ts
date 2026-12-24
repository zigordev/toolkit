import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { appNavForm, appNavPlaceStyles, appNavStyles, barHeight } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const none = { top: 0, right: 0, bottom: 0, left: 0 };
const notch = { top: 59, right: 21, bottom: 34, left: 44 };

describe('appNavForm', () => {
  it('is a bar on a phone and a rail from 600 points', () => {
    expect(appNavForm(599, true)).toBe('bar');
    expect(appNavForm(600, true)).toBe('rail');
  });

  it('hides from 600 points when the app turns the rail off, and keeps the bar on a phone', () => {
    expect(appNavForm(600, false)).toBe('hidden');
    expect(appNavForm(599, false)).toBe('bar');
  });
});

describe('appNavStyles', () => {
  it('lays the places out in a row along the bottom, each as wide as the others, as on the web', () => {
    const { bar, list, place } = appNavStyles(light, { wide: false, insets: none });

    expect(list).toEqual({ flexDirection: 'row' });
    expect(bar.backgroundColor).toBe(light['color-bg-raised']);
    expect(bar.borderTopWidth).toBe(light['border-width-hairline']);
    expect(bar.borderTopColor).toBe(light['color-border-subtle']);
    expect(place).toMatchObject({ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 });
  });

  it('gives each place 64 points of height, more than the 48 a finger needs', () => {
    const { place } = appNavStyles(light, { wide: false, insets: none });

    expect(place.minHeight).toBe(light['size-nav-bar']);
    expect(Number(place.minHeight)).toBeGreaterThanOrEqual(48);
    expect(place.gap).toBe(light['space-1']);
  });

  it('keeps clear of the home indicator and of a notch at either side', () => {
    const { bar } = appNavStyles(light, { wide: false, insets: notch });

    expect(bar.paddingBottom).toBe(34);
    expect(bar.paddingLeft).toBe(44);
    expect(bar.paddingRight).toBe(21);
  });

  it('turns into a rail 80 points wide at the start from 600 points, with a hairline at its end', () => {
    const { bar, list, place } = appNavStyles(light, { wide: true, insets: none });

    expect(list.flexDirection).toBe('column');
    expect(list.gap).toBe(light['space-1']);
    expect(bar.width).toBe(light['size-nav-rail']);
    expect(bar.borderRightWidth).toBe(light['border-width-hairline']);
    expect(bar.borderTopWidth).toBeUndefined();
    expect(place.flexGrow).toBeUndefined();
  });

  it('keeps the rail clear of the status bar, the home indicator and a notch at the start', () => {
    const { bar } = appNavStyles(light, { wide: true, insets: notch });

    expect(bar.paddingTop).toBe(59);
    expect(bar.paddingBottom).toBe(34);
    expect(bar.paddingLeft).toBe(44);
    expect(bar.width).toBe(light['size-nav-rail'] + 44);
  });

  it('scrolls only the places and the 12 points around them, so no place slides under the clock', () => {
    const { list } = appNavStyles(light, { wide: true, insets: notch });

    expect(list).toEqual({
      flexDirection: 'column',
      gap: light['space-1'],
      paddingVertical: light['space-3'],
    });
  });
});

describe('appNavPlaceStyles', () => {
  it('draws a place in the muted colour, with a clear indicator 56 by 32 points, as on the web', () => {
    const { indicator, label, iconColor } = appNavPlaceStyles(light, {
      current: false,
      pressed: false,
    });

    expect(indicator).toMatchObject({
      width: light['size-nav-indicator-inline'],
      height: light['size-nav-indicator-block'],
      borderRadius: light['radius-full'],
      backgroundColor: 'transparent',
    });
    expect(label.color).toBe(light['color-fg-muted']);
    expect(label.fontSize).toBe(light['font-size-xs']);
    expect(label.fontWeight).toBe(light['font-weight-medium']);
    expect(iconColor).toBe(light['color-fg-muted']);
  });

  it('marks the current place with the soft accent behind its icon, the accent text colour and a semibold label', () => {
    const { indicator, label, iconColor } = appNavPlaceStyles(light, {
      current: true,
      pressed: false,
    });

    expect(indicator.backgroundColor).toBe(light['color-accent-soft']);
    expect(iconColor).toBe(light['color-accent-text']);
    expect(label.color).toBe(light['color-fg-default']);
    expect(label.fontWeight).toBe(light['font-weight-semibold']);
  });

  it('fills the indicator with the colour the web uses for a hover while a finger presses a place', () => {
    expect(
      appNavPlaceStyles(light, { current: false, pressed: true }).indicator.backgroundColor
    ).toBe(light['color-bg-hover']);
    expect(
      appNavPlaceStyles(light, { current: true, pressed: true }).indicator.backgroundColor
    ).toBe(light['color-accent-soft']);
  });

  it('takes the dark colours in dark mode', () => {
    const { indicator, iconColor } = appNavPlaceStyles(dark, { current: true, pressed: false });

    expect(indicator.backgroundColor).toBe(dark['color-accent-soft']);
    expect(iconColor).toBe(dark['color-accent-text']);
  });
});

describe('barHeight', () => {
  it('lifts the toasts by the height of the bar above the home indicator, which they keep clear of already', () => {
    expect(barHeight(98, notch)).toBe(64);
    expect(barHeight(64, none)).toBe(64);
    expect(barHeight(10, notch)).toBe(0);
  });
});
