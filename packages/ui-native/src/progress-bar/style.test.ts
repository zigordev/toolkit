import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { progressMotion, progressStyles, shareOf } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('shareOf', () => {
  it('fills the share of the whole that the value has reached', () => {
    expect(shareOf(62, 100)).toBe(0.62);
    expect(shareOf(11, 15)).toBe(0.7333);
  });

  it('fills nothing below 0 and everything above the whole', () => {
    expect(shareOf(0, 100)).toBe(0);
    expect(shareOf(-5, 100)).toBe(0);
    expect(shareOf(130, 100)).toBe(1);
  });

  it('fills nothing for a value that is not a number, as the web does', () => {
    expect(shareOf(0, 0)).toBe(0);
    expect(shareOf(Number.NaN, 100)).toBe(0);
  });
});

describe('progressStyles', () => {
  const styles = progressStyles(light);

  it('draws a bar 8 points high across the whole width, which gives way to words beside it', () => {
    expect(styles.bar).toEqual({
      width: '100%',
      flexShrink: 1,
      minWidth: 0,
      height: light['space-2'],
    });
    expect(light['space-2']).toBe(8);
  });

  it('lays a rounded sunken track under it, which clips the fill', () => {
    expect(styles.track).toEqual({
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      overflow: 'hidden',
      borderRadius: light['radius-full'],
      backgroundColor: light['color-bg-sunken'],
    });
  });

  it('fills from the start in the accent of the charts', () => {
    expect(styles.value).toEqual({
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      borderRadius: light['radius-full'],
      backgroundColor: light['color-chart-highlight'],
    });
  });

  it('marks a target with a thick line centred on it, 4 points past the track on each side', () => {
    const thick = light['border-width-thick'];
    expect(styles.target).toEqual({
      position: 'absolute',
      top: -light['space-1'],
      bottom: -light['space-1'],
      width: thick,
      marginLeft: -thick / 2,
      backgroundColor: light['color-fg-default'],
    });
  });

  it('takes its colours from the dark tokens in dark', () => {
    const night = progressStyles(dark);
    expect(night.track.backgroundColor).toBe(dark['color-bg-sunken']);
    expect(night.value.backgroundColor).toBe(dark['color-chart-highlight']);
    expect(night.target.backgroundColor).toBe(dark['color-fg-default']);
  });
});

describe('progressMotion', () => {
  it('moves the fill and the mark slowly, on the standard curve', () => {
    expect(progressMotion(light, false)).toEqual({
      duration: light['duration-slow'],
      easing: light['easing-standard'],
    });
  });

  it('jumps at once for someone who asked for less motion', () => {
    expect(progressMotion(light, true).duration).toBe(0);
  });
});
