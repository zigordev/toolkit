import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { type SegmentLook, segmentedControlStyles, segmentStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const base: SegmentLook = { current: false, disabled: false, pressed: false };

describe('segmentedControlStyles', () => {
  it('lays the options side by side on a sunken track as wide as they are', () => {
    const styles = segmentedControlStyles(light);

    expect(styles.track.backgroundColor).toBe(light['color-bg-sunken']);
    expect(styles.track.borderRadius).toBe(light['radius-button']);
    expect(styles.track.alignSelf).toBe('flex-start');
    expect(styles.track.flexGrow).toBe(0);
    expect(styles.options.flexDirection).toBe('row');
    expect(styles.options.gap).toBe(light['space-1']);
    expect(styles.options.padding).toBe(light['space-1']);
  });
});

describe('segmentStyles', () => {
  it('leaves an option clear with muted text, and raises the chosen one with a hairline ring', () => {
    const option = segmentStyles(light, base);
    const chosen = segmentStyles(light, { ...base, current: true });

    expect(option.segment.backgroundColor).toBe('transparent');
    expect(option.segment.borderColor).toBe('transparent');
    expect(option.label.color).toBe(light['color-fg-muted']);
    expect(chosen.segment.backgroundColor).toBe(light['color-bg-raised']);
    expect(chosen.segment.borderColor).toBe(light['color-border-subtle']);
    expect(chosen.label.color).toBe(light['color-fg-default']);
  });

  it('darkens the text of a pressed option, as the web does on hover', () => {
    const pressed = segmentStyles(light, { ...base, pressed: true });

    expect(pressed.label.color).toBe(light['color-fg-default']);
    expect(pressed.segment.backgroundColor).toBe('transparent');
  });

  it('greys the text of a disabled option out, and keeps the chosen one raised', () => {
    const disabled = segmentStyles(light, {
      ...base,
      current: true,
      disabled: true,
      pressed: true,
    });

    expect(disabled.label.color).toBe(light['color-fg-disabled']);
    expect(disabled.segment.backgroundColor).toBe(light['color-bg-raised']);
  });

  it('gives every option a touch target of at least 44 points', () => {
    const { segment, hitSlop } = segmentStyles(light, base);
    const height = Number(segment.minHeight) + 2 * hitSlop;

    expect(segment.minHeight).toBe(light['size-control-lg'] - 2 * light['space-1']);
    expect(height).toBe(light['size-control-lg']);
    expect(height).toBeGreaterThanOrEqual(44);
    expect(Number(segment.minWidth)).toBeGreaterThanOrEqual(44);
  });

  it('sets the label small and semibold on one tight line', () => {
    const { label, segment } = segmentStyles(light, base);

    expect(label.fontSize).toBe(light['font-size-sm']);
    expect(label.fontWeight).toBe(light['font-weight-semibold']);
    expect(label.lineHeight).toBe(
      Math.round(light['font-size-sm'] * light['font-line-height-tight'])
    );
    expect(segment.paddingHorizontal).toBe(light['space-3']);
  });

  it('takes the dark colours in dark mode', () => {
    expect(segmentStyles(dark, { ...base, current: true }).segment.backgroundColor).toBe(
      dark['color-bg-raised']
    );
  });
});
