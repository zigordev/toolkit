import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { iconNames } from './names.ts';

const src = join(dirname(fileURLToPath(import.meta.url)), '..');

function sourcesIn(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      return sourcesIn(path);
    }
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

const lucideImports = sourcesIn(src).flatMap((path) =>
  [...readFileSync(path, 'utf8').matchAll(/['"](lucide-react-native(?:\/[^'"]*)?)['"]/g)].map(
    ([, specifier]) => ({ file: relative(src, path), specifier: specifier ?? '' })
  )
);

describe("the imports of Lucide's icons", () => {
  it('finds one import for each icon, so the check reads the sources', () => {
    expect(lucideImports).toHaveLength(iconNames.length);
  });

  it("takes each icon from its own file, never from Lucide's main entry or its list of every icon, which would put all of Lucide in the app", () => {
    expect(
      lucideImports.filter(
        ({ specifier }) => !/^lucide-react-native\/icons\/[a-z0-9-]+$/.test(specifier)
      )
    ).toEqual([]);
  });
});
