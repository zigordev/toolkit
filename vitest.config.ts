import { defineConfig } from 'vitest/config';
import { spanishFirst } from './packages/dev/test/spanish-first.ts';

const floor = 90;
const floors = { lines: floor, functions: floor, branches: floor, statements: floor };

export default defineConfig({
  test: {
    projects: [
      'packages/*/vitest.config.ts',
      'packages/*/vitest.db.config.ts',
      'template/vitest.config.ts',
      'template/apps/*/vitest.config.ts',
      'template/apps/*/vitest.db.config.ts',
      'template/packages/*/vitest.config.ts',
      'template/packages/*/vitest.db.config.ts',
      spanishFirst('vitest.config.ts', 'template'),
      spanishFirst('apps/template-web/vitest.config.ts', 'template-web', [
        'src/server.e2e.test.ts',
      ]),
      spanishFirst('apps/template-api/vitest.config.ts', 'template-api'),
      spanishFirst('apps/template-mobile/vitest.config.ts', 'template-mobile'),
    ],
    coverage: {
      provider: 'v8',
      include: [
        'packages/*/src/**/*.{ts,tsx}',
        'template/apps/*/src/**/*.{ts,tsx}',
        'template/packages/*/src/**/*.{ts,tsx}',
        'packages/*/*.js',
        'packages/*/shared/.claude/hooks/*.mjs',
      ],
      exclude: [
        '**/*.test.{js,ts,tsx}',
        '**/*.client.{ts,tsx}',
        '**/*.native.{ts,tsx}',
        '**/*.d.ts',
        '**/src/generated/**',
        'packages/ui/src/**',
      ],
      reporter: ['text'],
      thresholds: {
        ...floors,
        'template/{apps,packages}/*/src/**/*.{ts,tsx}': floors,
      },
    },
  },
});
