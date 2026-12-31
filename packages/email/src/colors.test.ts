import { products } from '@zigordev/tokens';
import { nativeTheme } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { colorsOf, inColors, placesForColors, themeOf } from './colors.ts';
import { theme } from './generated/theme.ts';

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

describe('colorsOf', () => {
  it.each(products)('gives %s its own colours, the light ones of the tokens', (product) => {
    const tokens = nativeTheme({ mode: 'light', product });

    expect(colorsOf(product)).toEqual({
      page: tokens['color-bg-page'],
      raised: tokens['color-bg-raised'],
      text: tokens['color-fg-default'],
      muted: tokens['color-fg-muted'],
      border: tokens['color-border-subtle'],
      accent: tokens['color-accent-solid'],
      accentOn: tokens['color-accent-on'],
      accentText: tokens['color-accent-text'],
    });
    expect(colorsOf(product).accent).not.toBe(theme.colors.accent);
  });

  it.each(['template', 'notes', '', 'constructor'])(
    "gives '%s', a name the tokens do not know, the template's colours",
    (name) => {
      expect(colorsOf(name)).toBe(theme.colors);
    }
  );

  it.each(['template', ...products])(
    'keeps every text of %s at 4.5:1 or more on what lies behind it, the button first',
    (name) => {
      const { accent, accentOn, accentText, muted, page, raised, text } = colorsOf(name);

      expect(contrast(accentOn, accent)).toBeGreaterThanOrEqual(4.5);
      for (const behind of [page, raised]) {
        for (const ink of [text, muted, accentText]) {
          expect(contrast(ink, behind)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  );
});

describe('themeOf', () => {
  it('changes the colours alone: the font, the sizes, the space and the corners stay', () => {
    expect(themeOf('gpool')).toEqual({ ...theme, colors: colorsOf('gpool') });
    expect(themeOf('notes')).toEqual(theme);
  });
});

describe('inColors', () => {
  it('puts each colour in its place, and leaves the places for the values alone', () => {
    const template = {
      subject: 'Hello {{name}}',
      html: `<p style="color:${placesForColors.text};background-color:${placesForColors.page}">{{name}}</p>`,
      text: 'Hello {{name}}',
    };

    expect(inColors(template, colorsOf('gpool'))).toEqual({
      ...template,
      html: `<p style="color:${colorsOf('gpool').text};background-color:${colorsOf('gpool').page}">{{name}}</p>`,
    });
  });
});
