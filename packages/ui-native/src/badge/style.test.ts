import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { badgeStyles, badgeText, showsBadge } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('showsBadge', () => {
  it('shows a dot when there is no count, and a count above 0', () => {
    expect(showsBadge(undefined)).toBe(true);
    expect(showsBadge(1)).toBe(true);
    expect(showsBadge(120)).toBe(true);
  });

  it('shows nothing for 0, less or no number, so the app can pass the count it has', () => {
    expect(showsBadge(0)).toBe(false);
    expect(showsBadge(-2)).toBe(false);
    expect(showsBadge(Number.NaN)).toBe(false);
  });
});

describe('badgeText', () => {
  it('writes the count, up to 99 unless the app says otherwise', () => {
    expect(badgeText(3)).toBe('3');
    expect(badgeText(99)).toBe('99');
    expect(badgeText(120)).toBe('99+');
    expect(badgeText(12, 9)).toBe('9+');
  });
});

describe('badgeStyles', () => {
  it('draws a count as a round label in the danger text colour with the page colour inside', () => {
    const { badge, label } = badgeStyles(light, { kind: 'count' });

    expect(badge.backgroundColor).toBe(light['color-danger-text']);
    expect(badge.borderRadius).toBe(light['radius-full']);
    expect(badge.height).toBe(light['size-icon-md']);
    expect(badge.minWidth).toBe(light['size-icon-md']);
    expect(badge.paddingHorizontal).toBe(light['space-1']);
    expect(label.color).toBe(light['color-bg-page']);
    expect(label.fontSize).toBe(light['font-size-xs']);
    expect(label.fontWeight).toBe(light['font-weight-bold']);
    expect(label.fontVariant).toEqual(['tabular-nums']);
    expect(label.lineHeight).toBe(
      Math.round(light['font-size-xs'] * light['font-line-height-tight'])
    );
  });

  it('draws a dot 8 points across, with no room for a number', () => {
    const { badge } = badgeStyles(light, { kind: 'dot' });

    expect(light['space-2']).toBe(8);
    expect(badge.width).toBe(light['space-2']);
    expect(badge.height).toBe(light['space-2']);
    expect(badge.minWidth).toBeUndefined();
    expect(badge.paddingHorizontal).toBeUndefined();
  });

  it('sits in the middle of a row, or at the start of a column, when nothing anchors it', () => {
    expect(badgeStyles(light, { kind: 'count' }).holder).toEqual({
      flexDirection: 'row',
      alignItems: 'center',
    });
    expect(badgeStyles(light, { kind: 'dot' }).holder.position).toBeUndefined();
  });

  it('starts a count on an icon button at the icon middle, 8 points above it, as on the web', () => {
    const { holder } = badgeStyles(light, { kind: 'count', anchor: 'button' });

    expect(holder).toEqual({
      position: 'absolute',
      insetBlockStart: -light['space-2'],
      insetInlineStart: '50%',
    });
  });

  it('sets a dot on an icon button over its top corner at the end of the line, as on the web', () => {
    const { holder } = badgeStyles(light, { kind: 'dot', anchor: 'button' });

    expect(holder.position).toBe('absolute');
    expect(holder.insetBlockStart).toBe(-light['space-1']);
    expect(holder.insetInlineEnd).toBe(-4);
  });

  it('starts a count on a place of the bottom bar at the middle of its indicator, at its top, as on the web', () => {
    const { holder } = badgeStyles(light, { kind: 'count', anchor: 'place' });
    const above = (light['size-nav-indicator-block'] - light['size-icon-lg']) / 2;

    expect(holder).toEqual({
      position: 'absolute',
      insetBlockStart: above - light['space-1'],
      insetInlineStart: light['size-nav-indicator-inline'] / 2,
    });
  });

  it('sets a dot on a place of the bottom bar level with the icon top, 8 points past the middle, as on the web', () => {
    const { holder } = badgeStyles(light, { kind: 'dot', anchor: 'place' });

    expect(holder).toEqual({
      position: 'absolute',
      insetBlockStart: (light['size-nav-indicator-block'] - light['size-icon-lg']) / 2,
      insetInlineStart: light['size-nav-indicator-inline'] / 2 + light['space-2'],
    });
  });

  it('takes the dark colours in dark mode', () => {
    const { badge, label } = badgeStyles(dark, { kind: 'count' });

    expect(badge.backgroundColor).toBe(dark['color-danger-text']);
    expect(label.color).toBe(dark['color-bg-page']);
  });
});
