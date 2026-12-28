import { defineConfig, type Plugin } from 'vitest/config';

/** A picture that is imported, as Next.js hands it out: an object with its address, the build's mark in the name. */
const pictures: Plugin = {
  name: 'pictures',
  enforce: 'pre',
  load(id) {
    const [, name, ending] = /([^/]+)\.(avif|webp|png|jpg)$/.exec(id) ?? [];
    if (!name) return null;
    const src = `/_next/static/media/${name}.0mark.${ending}`;
    return `export default ${JSON.stringify({ src, width: 1, height: 1 })}`;
  },
};

export default defineConfig({
  plugins: [pictures],
  // The website's own tsconfig keeps `jsx: preserve` for Next.js to compile; a test that renders a
  // component (`renderToStaticMarkup`) has no Next.js, so it compiles JSX the way React's runtime reads it.
  oxc: { jsx: { runtime: 'automatic' } },
  test: {
    include: ['**/*.test.ts'],
    // Playwright's own tests (*.spec.ts) run in the Screen check, not here.
    exclude: ['node_modules/**', '.next/**', '**/*.spec.ts'],
    environment: 'node',
  },
  resolve: { alias: { '@': new URL('.', import.meta.url).pathname } },
});
