import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { signInFrameStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('signInFrameStyles', () => {
  it('sets a large bold title at the start, over the fields', () => {
    const { frame, title, description, body } = signInFrameStyles(light);
    expect(title.fontSize).toBe(light['font-size-3xl']);
    expect(title.fontWeight).toBe(light['font-weight-bold']);
    expect(title.textAlign).toBeUndefined();
    expect(description.color).toBe(light['color-fg-muted']);
    expect(frame.gap).toBe(light['space-6']);
    expect(body.gap).toBe(light['space-5']);
  });

  it('puts the fields straight on the page, with no card around them', () => {
    const { frame, body } = signInFrameStyles(light);
    for (const box of [frame, body]) {
      expect(box).not.toHaveProperty('backgroundColor');
      expect(box).not.toHaveProperty('borderWidth');
      expect(box).not.toHaveProperty('padding');
    }
  });

  it('keeps the fields in a column on a tablet', () => {
    const { frame } = signInFrameStyles(light);
    expect(frame.alignSelf).toBe('center');
    expect(frame.width).toBe('100%');
    expect(frame.maxWidth).toBe(light['size-container-xs']);
  });

  it('centres the foot in the muted colour', () => {
    const { foot } = signInFrameStyles(light);
    expect(foot.textAlign).toBe('center');
    expect(foot.color).toBe(light['color-fg-muted']);
  });

  it('takes the dark colours in dark mode', () => {
    const { title, text, foot } = signInFrameStyles(dark);
    expect(title.color).toBe(dark['color-fg-default']);
    expect(text.color).toBe(dark['color-fg-default']);
    expect(foot.color).toBe(dark['color-fg-muted']);
  });
});
