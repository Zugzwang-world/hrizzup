import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * T30 (design, section 16, rule 10): a scan of `src/views/**` for what a view must never do. A view is pure
 * and synchronous; a person's text reaches the page only as React text; every address goes through `SlotLink`;
 * nothing writes HTML, a style, a handler or an address of its own.
 */

const VIEWS = dirname(fileURLToPath(import.meta.url));

function filesUnder(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

/** The views themselves: every `.tsx` file under `views/`, which the tests and helpers (`.test.tsx`) aren't. */
const views = filesUnder(VIEWS).filter(
  (path) => path.endsWith('.tsx') && !path.endsWith('.test.tsx'),
);

/** A file's text without its comments. */
function uncommented(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

/** A file's code with comments and strings' contents left out, so the scan reads code and not prose. */
function code(text: string): string {
  return uncommented(text)
    .replace(/'(?:\\.|[^'\\\n])*'/g, "''")
    .replace(/`(?:\\.|[^`\\])*`/g, '``');
}

const FORBIDDEN: readonly [string, RegExp][] = [
  ['dangerouslySetInnerHTML', /dangerouslySetInnerHTML/],
  ['innerHTML', /innerHTML/],
  ['an href', /\bhref\s*=/],
  ['a src', /\bsrc\s*=/],
  ['a srcSet', /\bsrcSet\b/],
  ['an action', /\baction\s*=/],
  ['a formAction', /\bformAction\b/],
  ['an xlinkHref', /\bxlinkHref\b/],
  ['a poster', /\bposter\s*=/],
  ['a style', /\bstyle\s*=/],
  ['an event handler', /\bon[A-Z][A-Za-z]*\s*=/],
  ['a hook', /\buse[A-Z][A-Za-z]*\s*\(/],
  ['a use client directive', /use client/],
  ['async', /\basync\b|\bawait\b/],
  ['Date', /\bDate\b/],
  ['Math.random', /Math\.random/],
  ['Intl', /\bIntl\b|toLocale[A-Za-z]*\(/],
  ['an environment read', /\bprocess\.env\b|import\.meta\.env/],
  ['a next import', /from\s+'next\//],
  ['an h1', /<h1[\s>]/],
];

/** Every import specifier in a file's code: where it comes from, and whether it is a type import. */
function imports(text: string): { from: string; type: boolean }[] {
  return [...text.matchAll(/^import\s+(type\s+)?[^;]*?from\s*'([^']+)'/gm)].map((match) => ({
    from: match[2] as string,
    type: match[1] !== undefined,
  }));
}

describe('the views', () => {
  it('are the eight views and nothing else, so the scan below reads what it should', () => {
    expect(views.map((path) => relative(VIEWS, path)).sort()).toEqual([
      'content/about-me-card/v1.tsx',
      'content/blog-post-list/v1.tsx',
      'decorations/divider-lace-ribbon/v1.tsx',
      'navigation/animated-heading-link-boxes/v1.tsx',
      'navigation/named-rooms-link-hub/v1.tsx',
      'navigation/sidebar-link-boxes/v1.tsx',
      'social/contact-bullet-row-envelope/v1.tsx',
      'widgets/moon-phase/v1.tsx',
    ]);
  });

  for (const path of views) {
    describe(relative(VIEWS, path), () => {
      const text = readFileSync(path, 'utf8');
      const read = code(text);

      for (const [what, pattern] of FORBIDDEN) {
        it(`holds no ${what}`, () => {
          expect(pattern.test(read)).toBe(false);
        });
      }

      it('imports only react types, the slot helpers and its own record as a type', () => {
        const found = imports(uncommented(text));
        expect(found.length).toBeGreaterThan(0);
        for (const { from, type } of found) {
          if (from === '../../../render/slot.tsx') continue;
          expect(
            type && /^\.\.\/\.\.\/\.\.\/records\/[a-z-]+\/[a-z-]+\/v\d+\.ts$/.test(from),
            `${from} may only be imported as a type`,
          ).toBe(true);
        }
      });
    });
  }

  it('the scan itself finds each forbidden thing in a view that has it', () => {
    const bad = code(
      `import { useState } from 'react'; export function View() { const [a] = useState(0); return <a href={x} style={{}} onClick={f}><h1 dangerouslySetInnerHTML={y} /></a>; }`,
    );
    for (const [what, pattern] of FORBIDDEN) {
      if (
        [
          'innerHTML',
          'a src',
          'a srcSet',
          'an action',
          'a formAction',
          'an xlinkHref',
          'a poster',
        ].includes(what)
      )
        continue;
      if (
        [
          'a use client directive',
          'async',
          'Date',
          'Math.random',
          'Intl',
          'an environment read',
          'a next import',
        ].includes(what)
      )
        continue;
      expect(pattern.test(bad), what).toBe(true);
    }
  });
});
