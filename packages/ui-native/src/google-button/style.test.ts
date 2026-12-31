import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { buttonStyles } from '../button/style.ts';
import { type GoogleButtonLook, googleButtonStyles } from './style.ts';

const modes = [
  ['light', nativeTokens.default.light],
  ['dark', nativeTokens.default.dark],
] as const;
const light = nativeTokens.default.light;
const base: GoogleButtonLook = { size: 'md', disabled: false, pressed: false };

describe('googleButtonStyles', () => {
  it.each(modes)("takes Google's own fill, line and words in %s mode", (_, tokens) => {
    const { container, label } = googleButtonStyles(tokens, base);
    expect(container.backgroundColor).toBe(tokens['color-google-bg']);
    expect(container.borderColor).toBe(tokens['color-google-border']);
    expect(container.borderWidth).toBe(tokens['border-width-hairline']);
    expect(label.color).toBe(tokens['color-google-fg']);
  });

  it('darkens its fill while pressed, and keeps its line', () => {
    const { container } = googleButtonStyles(light, { ...base, pressed: true });
    expect(container.backgroundColor).toBe(light['color-google-bg-hover']);
    expect(container.borderColor).toBe(light['color-google-border']);
  });

  it.each([
    ['sm', 16, 8],
    ['md', 20, 10],
    ['lg', 24, 12],
  ] as const)(
    "keeps the proportions of Google's drawing at %s: a mark of %i points and %i before the words",
    (size, mark, gap) => {
      const styles = googleButtonStyles(light, { ...base, size });
      expect(styles.mark).toBe(mark);
      expect(styles.container.gap).toBe(gap);
    }
  );

  it('is as high, as round and as easy to touch as the other buttons', () => {
    const google = googleButtonStyles(light, { ...base, size: 'lg' });
    const other = buttonStyles(light, {
      ...base,
      size: 'lg',
      variant: 'solid',
      tone: 'accent',
      iconOnly: false,
    });
    expect(google.container.minHeight).toBe(other.container.minHeight);
    expect(google.container.borderRadius).toBe(other.container.borderRadius);
    expect(google.label.fontSize).toBe(other.label.fontSize);
    expect(google.hitSlop).toBe(other.hitSlop);
  });

  it('greys out like every other button', () => {
    const { container, label } = googleButtonStyles(light, {
      ...base,
      disabled: true,
      pressed: true,
    });
    expect(container.backgroundColor).toBe(light['color-bg-disabled']);
    expect(container.borderColor).toBe('transparent');
    expect(label.color).toBe(light['color-fg-disabled']);
  });
});
