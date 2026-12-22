import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { type SwitchLook, type SwitchPlatform, switchStyles } from './style.ts';

const tokens = nativeTokens.default.light;
const flags = [false, true] as const;
const platforms: readonly SwitchPlatform[] = ['ios', 'android'];
const looks: SwitchLook[] = flags.flatMap((checked) =>
  flags.map((disabled) => ({ checked, disabled }))
);
const on: SwitchLook = { checked: true, disabled: false };
const off: SwitchLook = { checked: false, disabled: false };
const modes = Object.values(nativeTokens).flatMap((theme) => [theme.light, theme.dark]);
const iosOwnThumb = '#ffffff';

function part(hex: string, start: number): number {
  const share = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
  return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return 0.2126 * part(hex, 1) + 0.7152 * part(hex, 3) + 0.0722 * part(hex, 5);
}

function contrast(first: string, second: string): number {
  const one = luminance(first);
  const two = luminance(second);
  return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
}

describe('switchStyles', () => {
  it('gives a switch that is on the softer accent track on either phone, with the thumb each phone draws over it', () => {
    const ios = switchStyles(tokens, on, 'ios');
    const android = switchStyles(tokens, on, 'android');

    expect(ios.trackColor.true).toBe(tokens['color-accent-border-strong']);
    expect(android.trackColor.true).toBe(tokens['color-accent-border-strong']);
    expect(ios.thumbColor).toBe(tokens['color-accent-on']);
    expect(android.thumbColor).toBe(tokens['color-accent-text']);
  });

  it('leaves a switch that is off sunken, with the edge of a field and a muted thumb, on either phone', () => {
    for (const platform of platforms) {
      const styles = switchStyles(tokens, off, platform);

      expect(styles.trackColor.false).toBe(tokens['color-border-field']);
      expect(styles.backgroundColor).toBe(tokens['color-bg-sunken']);
      expect(styles.thumbColor).toBe(tokens['color-fg-muted']);
    }
  });

  it('keeps the track of a switch that is on at 3:1 against the page, in every theme, light and dark', () => {
    for (const mode of modes) {
      for (const platform of platforms) {
        const track = switchStyles(mode, on, platform).trackColor.true;

        expect(contrast(track, mode['color-bg-page'])).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("keeps an iPhone's thumb at 3:1 against the track: the white one of iOS 26, and the one older versions take", () => {
    for (const mode of modes) {
      const styles = switchStyles(mode, on, 'ios');

      expect(contrast(iosOwnThumb, styles.trackColor.true)).toBeGreaterThanOrEqual(3);
      expect(contrast(styles.thumbColor, styles.trackColor.true)).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps the Android thumb at 3:1 against the page, on or off, in every theme, light and dark', () => {
    for (const mode of modes) {
      const page = mode['color-bg-page'];

      expect(contrast(switchStyles(mode, on, 'android').thumbColor, page)).toBeGreaterThanOrEqual(
        3
      );
      expect(contrast(switchStyles(mode, off, 'android').thumbColor, page)).toBeGreaterThanOrEqual(
        3
      );
    }
  });

  it('greys a disabled switch out, on or off, on either phone', () => {
    for (const platform of platforms) {
      for (const look of looks.filter((one) => one.disabled)) {
        const styles = switchStyles(tokens, look, platform);

        expect(styles.trackColor).toEqual({
          false: tokens['color-border-subtle'],
          true: tokens['color-bg-disabled'],
        });
        expect(styles.backgroundColor).toBe(tokens['color-bg-disabled']);
        expect(styles.thumbColor).toBe(tokens['color-fg-disabled']);
      }
    }
  });

  it('holds the switch in the middle of a touch target of 48 points, in every state, on either phone', () => {
    for (const platform of platforms) {
      for (const look of looks) {
        expect(switchStyles(tokens, look, platform).box).toEqual({
          minWidth: 48,
          minHeight: 48,
          alignItems: 'center',
          justifyContent: 'center',
        });
      }
    }
  });
});
