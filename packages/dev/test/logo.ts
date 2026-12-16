import { symlinkSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

export const square =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M6 6h36v36H6z"/></svg>\n';

export const webApp = JSON.stringify({ name: 'web', dependencies: { next: '16.5.1' } });

export const fakeTokens: Readonly<Record<string, string>> = {
  'node_modules/@zigordev/tokens/package.json': JSON.stringify({
    name: '@zigordev/tokens',
    type: 'module',
    exports: { './native': './native.js' },
  }),
  'node_modules/@zigordev/tokens/native.js': [
    "const themes = { default: { 'color-accent-solid': '#b7a1f5', 'color-accent-on': '#0b181c' }, gpool: { 'color-accent-solid': '#6fd7bd', 'color-accent-on': '#0d1914' }, bare: {} };",
    'export const nativeTokens = themes;',
    "export function nativeTheme({ product }) { return themes[product ?? 'default']; }",
    '',
  ].join('\n'),
};

const sharpFolder = dirname(dirname(createRequire(import.meta.url).resolve('sharp')));

export function linkSharp(root: string): void {
  symlinkSync(sharpFolder, join(root, 'node_modules', 'sharp'), 'dir');
}
