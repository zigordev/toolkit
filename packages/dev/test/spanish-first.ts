import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin, TestProjectInlineConfiguration } from 'vitest/config';
import { startingIn } from '../src/new-product/language.ts';

const template = fileURLToPath(new URL('../../../template/', import.meta.url));
const guard = fileURLToPath(new URL('./spanish-first.setup.js', import.meta.url));

const startInSpanish: Plugin = {
  name: 'start-in-spanish',
  enforce: 'pre',
  transform: (code, id) => {
    const changed = startingIn('es', relative(template, id), code);
    return changed === code ? undefined : { code: changed, map: null };
  },
};

export function spanishFirst(
  config: string,
  name: string,
  exclude: string[] = []
): TestProjectInlineConfiguration {
  const from = join(template, config);
  return {
    extends: from,
    root: dirname(from),
    plugins: [startInSpanish],
    test: {
      name: `${name}:es`,
      exclude,
      setupFiles: [guard],
      fsModuleCache: false,
    },
  };
}
