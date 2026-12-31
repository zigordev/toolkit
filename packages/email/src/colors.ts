import type { EmailTemplate } from './fill.ts';
import { productColors, theme } from './generated/theme.ts';
import type { EmailColors, EmailTheme } from './theme.ts';

const byProduct = new Map(Object.entries(productColors));
const place = /\{\{colors\.([a-zA-Z]+)\}\}/g;

export const placesForColors = Object.fromEntries(
  Object.keys(theme.colors).map((name) => [name, `{{colors.${name}}}`])
) as unknown as EmailColors;

export function colorsOf(product: string): EmailColors {
  return byProduct.get(product) ?? theme.colors;
}

export function themeOf(product: string): EmailTheme {
  return { ...theme, colors: colorsOf(product) };
}

export function inColors(template: EmailTemplate, colors: EmailColors): EmailTemplate {
  return {
    ...template,
    html: template.html.replace(place, (_, name: keyof EmailColors) => colors[name]),
  };
}
