import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { iconNames } from './names.ts';

const here = dirname(fileURLToPath(import.meta.url));
const web = readFileSync(join(here, '../../../ui/src/icon/icon.tsx'), 'utf8');
const block = web.slice(web.indexOf('const glyphs = {'), web.indexOf('} as const satisfies'));
const webNames = [...block.matchAll(/^ {2}'?([a-z0-9-]+)'?: [A-Za-z0-9]+,$/gm)].map(
  ([, name]) => name
);

describe('iconNames', () => {
  it('reads the list of icons from the source of the web part', () => {
    expect(webNames.length).toBeGreaterThan(50);
  });

  it('holds the same names as the web, in the same order, so a product names each icon once', () => {
    expect([...iconNames]).toEqual(webNames);
  });
});
