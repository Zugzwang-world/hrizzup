import { defineConfig } from 'vitest/config';

// Node by default; a test that needs a DOM says `// @vitest-environment happy-dom` on its first
// line. Never add `passWithNoTests` (a run that finds no test fails) or a retry (the repository
// keeps every test runner from retrying: product/web/e2e/config.test.ts).
export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts', 'kit/*.test.ts'],
  },
});
