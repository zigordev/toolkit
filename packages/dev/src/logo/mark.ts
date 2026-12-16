export const area = { from: 6, to: 42 } as const;

const forbidden = [
  'text',
  'tspan',
  'textPath',
  'image',
  'script',
  'style',
  'foreignObject',
  'iframe',
  'video',
  'audio',
];

const carried = new Set([
  'fill',
  'fill-rule',
  'clip-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-dasharray',
  'stroke-dashoffset',
]);

const plain = new Set(['none', 'currentcolor', 'black', '#000', '#000000']);

function check(drawing: string): void {
  const element = new RegExp(`<(${forbidden.join('|')})\\b`, 'i').exec(drawing);
  if (element !== null) {
    throw new Error(
      `logo/mark.svg holds a <${element[1]}> element. A logo is one shape, with no text, picture, script or style`
    );
  }
  if (/\b(?:xlink:)?href\s*=\s*["']\s*(?!#)/i.test(drawing)) {
    throw new Error('logo/mark.svg links to another file. Draw the whole shape in it');
  }
  for (const [, value] of drawing.matchAll(
    /\b(?:fill|stroke|color|stop-color)\s*[=:]\s*["']?\s*([^"';>\s]+)/gi
  )) {
    if (value !== undefined && !plain.has(value.toLowerCase())) {
      throw new Error(
        `logo/mark.svg paints in ${value}. Draw it in black or currentColor, and the logo command paints it`
      );
    }
  }
  for (const [, value] of drawing.matchAll(
    /\b(?:opacity|fill-opacity|stroke-opacity)\s*[=:]\s*["']?\s*([^"';>\s]+)/gi
  )) {
    if (value !== '1' && value !== '100%') {
      throw new Error(`logo/mark.svg sets an opacity of ${value}. A logo is one flat colour`);
    }
  }
}

export function readMark(source: string): string {
  const open = /<svg\b[^>]*>/i.exec(source);
  const close = source.lastIndexOf('</svg>');
  if (open === null || close < open.index) {
    throw new Error('logo/mark.svg is not an SVG drawing');
  }
  const box = /\bviewBox\s*=\s*["']([^"']*)["']/i.exec(open[0])?.[1];
  const viewBox = box
    ?.trim()
    .split(/[\s,]+/)
    .join(' ');
  if (viewBox !== '0 0 48 48') {
    throw new Error(
      `logo/mark.svg has to use viewBox "0 0 48 48", not ${viewBox === undefined ? 'none' : `"${viewBox}"`}`
    );
  }
  const inner = source.slice(open.index + open[0].length, close).trim();
  const kept = [...open[0].matchAll(/\s([\w:-]+)\s*=\s*("[^"]*"|'[^']*')/g)]
    .filter(([, name]) => name !== undefined && carried.has(name))
    .map(([, name, value]) => `${name}=${value}`);
  const drawing = kept.length === 0 ? inner : `<g ${kept.join(' ')}>${inner}</g>`;
  check(drawing);
  return drawing.replace(
    /\b(fill|stroke)(\s*[=:]\s*["']?\s*)(?:black|#000000|#000)\b/gi,
    '$1$2currentColor'
  );
}
