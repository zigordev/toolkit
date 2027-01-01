import { defineConfig } from 'vitest/config';
import { spanishFirst } from './test/spanish-first.ts';

export default defineConfig({
  test: {
    projects: [spanishFirst('apps/template-web/vitest.browser.config.ts', 'template-web:browser')],
  },
});
