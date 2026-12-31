import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const floor = 90;
const tests = ['src/**/*.client.test.tsx'];

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  optimizeDeps: { entries: tests },
  test: {
    name: 'template-web:browser',
    include: tests,
    setupFiles: ['./vitest.browser.setup.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
      screenshotFailures: false,
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.client.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}'],
      reporter: ['text'],
      thresholds: { lines: floor, functions: floor, branches: floor, statements: floor },
    },
  },
});
