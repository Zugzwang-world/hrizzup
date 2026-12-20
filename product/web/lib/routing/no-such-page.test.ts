import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { NO_SUCH_PAGE } from './no-such-page.ts';

/**
 * The address that is no page (docs/design/pages.md, section 3.3 and T7), a stricter test than the proxy's old "private folder"
 * rule, which `app/[username]` would break: App Router routes any single part, a leading `_` included. The address must be one
 * that no route of `app/` answers, so the site's own prebuilt "Page not found" is what it gets.
 */

const APP = fileURLToPath(new URL('../../app', import.meta.url));
const ROUTE_FILE = /^(page|route)\.(tsx|ts|jsx|js|mdx)$/;

/**
 * Whether a folder's segments could answer an address's parts, as App Router reads them (and more strictly than it does):
 * - a route group `(x)` and a parallel slot `@x` are not part of an address and are skipped;
 * - `[x]` takes any one part; `[...x]` one or more; `[[...x]]` none or more (so it takes whatever is left);
 * - an intercepting folder (`(.)x`, `(..)x`, `(...)x`) is treated as taking any one part, since it can answer any address;
 * - any other folder, a private one `_x` included, takes the part with its own name (`%5F` read as `_`). App Router doesn't route a
 *   private folder, so this is stricter than it needs to be: a folder named `_` that holds `no-such/page` fails here.
 */
function answers(segments: readonly string[], parts: readonly string[]): boolean {
  const address = [...parts];
  for (const [at, segment] of segments.entries()) {
    if (/^\(\.{1,3}\)/.test(segment)) {
      if (address.length === 0) return false;
      address.shift();
      continue;
    }
    if (/^\(.*\)$/.test(segment) || segment.startsWith('@')) continue;
    if (/^\[\[\.\.\..+\]\]$/.test(segment)) return at === segments.length - 1;
    if (/^\[\.\.\..+\]$/.test(segment)) return at === segments.length - 1 && address.length >= 1;
    if (address.length === 0) return false;
    const part = address.shift() as string;
    if (/^\[.+\]$/.test(segment)) continue;
    if (segment.replaceAll('%5F', '_').replaceAll('%5f', '_') !== part) return false;
  }
  return address.length === 0;
}

/** The folders of `root` that hold a route (a page or a route handler) and answer the address, as their path from `root`. */
function routesAnswering(root: string, address: string): string[] {
  const parts = address.split('/').filter(Boolean);
  const found: string[] = [];
  for (const entry of readdirSync(root, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || !ROUTE_FILE.test(entry.name)) continue;
    const segments = relative(root, entry.parentPath).split(sep).filter(Boolean);
    if (answers(segments, parts)) found.push(segments.join('/') || '/');
  }
  return found.sort();
}

describe('the address that is no page', () => {
  it('has three parts, starts with `_` and is not `_next`', () => {
    const parts = NO_SUCH_PAGE.split('/').filter(Boolean);
    expect(NO_SUCH_PAGE.startsWith('/')).toBe(true);
    expect(parts).toHaveLength(3);
    expect(parts[0]?.startsWith('_')).toBe(true);
    expect(parts[0]).not.toBe('_next');
    // The first part is no `_next` anything (the framework's own files), and no top-level folder of app/ has its name.
    expect(parts[0]?.startsWith('_next')).toBe(false);
    expect(readdirSync(APP)).not.toContain(parts[0]);
  });

  it('is answered by no route of app/, dynamic, catch-all and optional ones included', () => {
    expect(routesAnswering(APP, NO_SUCH_PAGE)).toEqual([]);
    // The walk reads the real folder: it finds the identity routes, so an emptied app/ couldn't pass this on nothing.
    const found = routesAnswering(APP, '/pim');
    expect(found).toContain('[username]');
    expect(routesAnswering(APP, '/pim/repairs')).toContain('[username]/[link]');
  });

  it('is the one address the proxy and the rewrites hand strangers: neither names an address of its own', () => {
    // proxy.test.ts holds the proxy's answer to exactly `NO_SUCH_PAGE`; this holds both to importing it.
    const web = new URL('../../', import.meta.url);
    const imports: [string, string][] = [
      ['proxy.ts', "from './lib/routing/no-such-page.ts'"],
      ['lib/routing/rewrites.ts', "from './no-such-page.ts'"],
    ];
    for (const [file, statement] of imports) {
      const source = readFileSync(new URL(file, web), 'utf8');
      expect(source, file).toContain(statement);
      expect(source, `${file} names an address of its own`).not.toMatch(/['"`]\/_[^'"`]*['"`]/);
    }
  });
});

describe('finding the routes that answer an address', () => {
  const folder = mkdtempSync(join(tmpdir(), 'hrizzup-no-such-'));
  afterAll(() => rmSync(folder, { recursive: true, force: true }));

  /** A tree holding these route files, each in its own folder under `folder/<name>`. */
  function tree(name: string, files: string[]): string {
    const root = join(folder, name);
    for (const file of files) {
      mkdirSync(join(root, file, '..'), { recursive: true });
      writeFileSync(join(root, file), '');
    }
    return root;
  }

  it('is quiet about a tree that holds nothing that could answer', () => {
    const root = tree('quiet', [
      'page.tsx',
      'privacy/page.tsx',
      '[username]/page.tsx',
      '[username]/[link]/page.tsx',
      '(group)/about/page.tsx',
      '_private/page.tsx',
      'a/b/c/d/page.tsx',
      'api/[...rest]/route.ts',
      '@slot/page.tsx',
    ]);
    // `[username]/[link]` and `api/[...rest]` are two parts and `api/...` starts with another word.
    expect(routesAnswering(root, NO_SUCH_PAGE)).toEqual([]);
  });

  it('can fail: it reports each kind of folder that would answer the address', () => {
    const cases: [string, string, string][] = [
      ['three dynamic parts', '[a]/[b]/[c]/page.tsx', '[a]/[b]/[c]'],
      ['a catch-all', '[...x]/page.tsx', '[...x]'],
      ['an optional catch-all', '[[...x]]/page.tsx', '[[...x]]'],
      ['a folder of its own', '_/no-such/page/page.tsx', '_/no-such/page'],
      ['a folder of its own, written %5F', '%5F/no-such/page/route.ts', '%5F/no-such/page'],
      ['a catch-all under a group', '(g)/[...x]/page.tsx', '(g)/[...x]'],
      ['a catch-all after a first part', '_/[...x]/page.tsx', '_/[...x]'],
      ['a dynamic part then its own', '[a]/no-such/page/page.tsx', '[a]/no-such/page'],
    ];
    for (const [label, file, expected] of cases) {
      const root = tree(label.replaceAll(' ', '-'), [file]);
      expect(routesAnswering(root, NO_SUCH_PAGE), label).toEqual([expected]);
    }
  });
});
