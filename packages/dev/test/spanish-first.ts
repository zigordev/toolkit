import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin, TestProjectInlineConfiguration } from 'vitest/config';
import type { TestProject } from 'vitest/node';
import { startingIn } from '../src/new-product/language.ts';

const template = fileURLToPath(new URL('../../../template/', import.meta.url));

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
      globalSetup: [fileURLToPath(import.meta.url)],
      fsModuleCache: false,
    },
  };
}

export async function setup(project: TestProject): Promise<void> {
  const web = await project.import<{ readonly defaultLocale: string }>(
    join(template, 'apps/template-web/src/i18n/locales.ts')
  );
  const api = await project.import<{ readonly firstLanguage: string }>(
    join(template, 'apps/template-api/src/product.ts')
  );
  if (web.defaultLocale !== 'es' || api.firstLanguage !== 'es') {
    throw new Error(`${project.name} runs the template with English first, not with Spanish`);
  }
}
