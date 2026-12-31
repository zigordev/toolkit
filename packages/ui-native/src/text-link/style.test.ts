import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { type TextLinkLook, textLinkStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const base: TextLinkLook = { align: 'start', pressed: false };

describe('textLinkStyles', () => {
  it('draws the link in semibold and the accent, after muted words', () => {
    const { text, link } = textLinkStyles(light, base);
    expect(text.color).toBe(light['color-fg-muted']);
    expect(link.color).toBe(light['color-accent-text']);
    expect(link.fontWeight).toBe(light['font-weight-semibold']);
  });

  it('underlines the link while a finger is on it', () => {
    expect(textLinkStyles(light, base).link.textDecorationLine).toBe('none');
    expect(textLinkStyles(light, { ...base, pressed: true }).link.textDecorationLine).toBe(
      'underline'
    );
  });

  it('takes a touch of 48 points, and gives that room back to the screen', () => {
    const { touch, text } = textLinkStyles(light, base);
    const reach = Number(touch.paddingVertical);
    expect(Number(text.lineHeight) + 2 * reach).toBe(light['size-control-lg']);
    expect(touch.marginVertical).toBe(-reach);
  });

  it.each([
    ['start', 'flex-start', 'left'],
    ['center', 'center', 'center'],
    ['end', 'flex-end', 'right'],
  ] as const)(
    'stands at the %s of its row, with its lines on the same side',
    (align, box, words) => {
      const { touch, text } = textLinkStyles(light, { ...base, align });
      expect(touch.alignSelf).toBe(box);
      expect(text.textAlign).toBe(words);
    }
  );

  it('takes the dark colours in dark mode', () => {
    expect(textLinkStyles(dark, base).link.color).toBe(dark['color-accent-text']);
    expect(textLinkStyles(dark, base).text.color).toBe(dark['color-fg-muted']);
  });
});
