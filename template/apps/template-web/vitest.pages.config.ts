import { fileURLToPath } from 'node:url';
import { defineProject } from 'vitest/config';

export default defineProject({
  root: fileURLToPath(new URL('.', import.meta.url)),
  test: {
    name: 'template-web:pages',
    include: ['browser/**/*.test.ts'],
    maxConcurrency: 4,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
