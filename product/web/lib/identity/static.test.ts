import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

/**
 * The identity routes stay static (docs/design/pages.md, section 3.1, rule 3, and T9; the two text routes since P1.5, T34): no route, nor anything it imports, reads
 * `cookies()`, `headers()`, `draftMode()`, `connection()` or `searchParams`, since any of them at render time turns an ISR page into
 * one that renders on every request (or an error). Every route exports `revalidate = 3600` and an empty `generateStaticParams`,
 * and sets no `dynamic`, `dynamicParams` or `runtime`; a text route exports `GET` besides and never touches its request. And
 * `unstable_cache` appears only in `tagPage`.
 *
 * The walk follows every import the routes make into the website's own files and the workspace packages' source (it stops at
 * `node_modules`), so a helper three imports away is checked as well.
 */

const WEB = fileURLToPath(new URL('../../', import.meta.url));
const PACKAGES = resolve(WEB, '../packages');
const PAGES = ['app/[username]/page.tsx', 'app/[username]/[link]/page.tsx'].map((file) =>
  join(WEB, file),
);
/** The two text routes (docs/design/identity-machine.md, T34): route handlers, ISR exactly as the pages are. */
const TEXT_ROUTES = ['app/[username]/text/route.ts', 'app/[username]/text/[link]/route.ts'].map(
  (file) => join(WEB, file),
);
const ROUTES = [...PAGES, ...TEXT_ROUTES];

/** A file's code without its comments (the words are used in prose, and a comment reads nothing). */
function withoutComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
}

/**
 * `searchParams` is a page's prop (or a `URL`'s own property, which other code of ours reads and which isn't the page's query). In
 * the routes and in `lib/identity/`, where a page's props are handled, every use of the word counts; in the code they import, only
 * one that isn't a property of something (`url.searchParams`).
 */
const STRICT_SEARCH_PARAMS = /\bsearchParams\b/;
const LOOSE_SEARCH_PARAMS = /(?<![.\w$])searchParams\b/;

const FORBIDDEN: readonly [string, RegExp][] = [
  [
    'an import of next/headers',
    /from\s*['"]next\/headers['"]|import\s*\(\s*['"]next\/headers['"]\s*\)/,
  ],
  ['a call of cookies()', /(?<![.\w$])cookies\s*\(/],
  ['a call of headers()', /(?<![.\w$])headers\s*\(/],
  ['a call of draftMode()', /(?<![.\w$])draftMode\s*\(/],
  ['a call of connection()', /(?<![.\w$])connection\s*\(/],
];

/** What a file's code does that a static page may not: each as words. `strict` is for the files that handle a page's props. */
function forbiddenIn(source: string, strict = true): string[] {
  const code = withoutComments(source);
  const found = FORBIDDEN.filter(([, pattern]) => pattern.test(code)).map(([what]) => what);
  if ((strict ? STRICT_SEARCH_PARAMS : LOOSE_SEARCH_PARAMS).test(code)) found.push('searchParams');
  return found;
}

/** Whether a file handles a page's props: the routes and `lib/identity/`'s own files. */
const handlesProps = (file: string) =>
  file.startsWith(join(WEB, 'app')) || file.startsWith(join(WEB, 'lib/identity'));

/** The module names a file imports (static, side-effect and dynamic imports, and re-exports). */
function importsOf(source: string): string[] {
  const code = withoutComments(source);
  const names = new Set<string>();
  for (const pattern of [
    /(?:import|export)\s[^'";]*?\sfrom\s*['"]([^'"]+)['"]/g,
    /import\s*['"]([^'"]+)['"]/g,
    /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ]) {
    for (const found of code.matchAll(pattern)) names.add(found[1] as string);
  }
  return [...names];
}

/** The file a module name names, when it is one of ours: the website's `@/…`, a relative path or a workspace package. */
function resolveImport(from: string, name: string): string | null {
  const tryFiles = (base: string): string | null => {
    for (const candidate of [
      base,
      `${base}.ts`,
      `${base}.tsx`,
      join(base, 'index.ts'),
      join(base, 'index.tsx'),
    ]) {
      if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
    }
    return null;
  };
  if (name.startsWith('.')) return tryFiles(resolve(dirname(from), name));
  if (name.startsWith('@/')) return tryFiles(join(WEB, name.slice(2)));
  const workspace = /^@hrizzup\/([^/]+)(\/.*)?$/.exec(name);
  if (workspace) {
    const folder = join(PACKAGES, workspace[1] as string);
    const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')) as {
      exports?: Record<string, string>;
    };
    const target = manifest.exports?.[workspace[2] ? `.${workspace[2]}` : '.'];
    return target ? tryFiles(resolve(folder, target)) : null;
  }
  return null;
}

/** Whether a name is one of ours that must resolve (a relative path, the website's alias or a workspace package). */
const isOurs = (name: string) =>
  name.startsWith('.') || name.startsWith('@/') || name.startsWith('@hrizzup/');

/** Every file the entries import, directly or not, the entries themselves included. A name of ours that doesn't resolve is reported. */
function reached(entries: readonly string[]): { files: string[]; unresolved: string[] } {
  const seen = new Set<string>();
  const unresolved: string[] = [];
  const queue = [...entries];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    for (const name of importsOf(readFileSync(file, 'utf8'))) {
      if (!isOurs(name)) continue;
      const target = resolveImport(file, name);
      if (target === null) unresolved.push(`${relative(WEB, file)} imports ${name}`);
      else queue.push(target);
    }
  }
  return { files: [...seen].sort(), unresolved };
}

/** Every file of the website's own code that a page, route or helper could be: not a test, not `node_modules` or `.next`. */
function websiteSources(folder: string, found: string[] = []): string[] {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (['node_modules', '.next', 'e2e', 'test-results', 'scripts'].includes(entry.name)) continue;
    const path = join(folder, entry.name);
    if (entry.isDirectory()) websiteSources(path, found);
    else if (/\.(ts|tsx)$/.test(entry.name) && !/\.(test|spec)\.tsx?$/.test(entry.name))
      found.push(path);
  }
  return found;
}

describe('the identity routes', () => {
  const { files, unresolved } = reached(ROUTES);

  it('reach everything they import, and the walk finds the code that draws a page', () => {
    expect(unresolved).toEqual([]);
    const names = files.map((file) => relative(WEB, file));
    // If a refactor broke the walk, the checks below would pass on nothing.
    expect(names).toEqual(
      expect.arrayContaining([
        'app/[username]/page.tsx',
        'app/[username]/[link]/page.tsx',
        'app/[username]/text/route.ts',
        'app/[username]/text/[link]/route.ts',
        'lib/identity/text-route.ts',
        'lib/identity/forms/text.ts',
        'lib/identity/serve.tsx',
        'lib/identity/page.ts',
        'lib/identity/model.ts',
        'lib/identity/frame.tsx',
        'lib/identity/tags.ts',
        'lib/db.ts',
        'lib/env.ts',
        '../packages/elements/src/render/index.ts',
        '../packages/db/src/transaction.ts',
        '../packages/core/src/name-shapes.ts',
      ]),
    );
    expect(files.length).toBeGreaterThan(40);
  });

  it('never read cookies, headers, the draft mode, the connection or the query, nor anything they import', () => {
    const found = files.flatMap((file) =>
      forbiddenIn(readFileSync(file, 'utf8'), handlesProps(file)).map(
        (what) => `${relative(WEB, file)}: ${what}`,
      ),
    );
    expect(found).toEqual([]);
  });

  it('are held to it in every file of lib/identity/, imported or not', () => {
    const own = readdirSync(join(WEB, 'lib/identity'))
      .filter((name) => /\.(ts|tsx)$/.test(name) && !/\.(test|spec)\.tsx?$/.test(name))
      .map((name) => join(WEB, 'lib/identity', name));
    expect(own.length).toBeGreaterThan(5);
    const found = own.flatMap((file) =>
      forbiddenIn(readFileSync(file, 'utf8')).map((what) => `${relative(WEB, file)}: ${what}`),
    );
    expect(found).toEqual([]);
  });

  // The whole site's code, read for the first time: on a busy machine that alone takes seconds.
  const modules = new Map<string, unknown>();
  beforeAll(async () => {
    for (const route of ROUTES) modules.set(route, await import(route));
  }, 60_000);

  it('export `revalidate = 3600` and an empty `generateStaticParams`, and set no `dynamic`, `dynamicParams` or `runtime`', () => {
    for (const route of ROUTES) {
      const name = relative(WEB, route);
      const code = withoutComments(readFileSync(route, 'utf8'));
      expect(code, name).toMatch(/export const revalidate = 3600;/);
      expect(code, name).toMatch(
        /export function generateStaticParams\(\)\s*\{\s*return \[\];\s*\}/,
      );
      for (const setting of [
        'dynamic',
        'dynamicParams',
        'runtime',
        'fetchCache',
        'preferredRegion',
      ]) {
        expect(code, `${name} sets ${setting}`).not.toMatch(
          new RegExp(`export\\s+(const|let|var)\\s+${setting}\\b`),
        );
      }
      const module = modules.get(route) as Record<string, unknown>;
      expect(module.revalidate, name).toBe(3600);
      expect((module.generateStaticParams as () => unknown)(), name).toEqual([]);
      expect(Object.keys(module).sort(), name).toEqual(
        PAGES.includes(route)
          ? ['default', 'generateMetadata', 'generateStaticParams', 'revalidate']
          : ['GET', 'generateStaticParams', 'revalidate'],
      );
    }
  });

  it('give a text route nothing of the request: its `_request` is never used, and it reads only its `params`', () => {
    for (const route of TEXT_ROUTES) {
      const name = relative(WEB, route);
      const code = withoutComments(readFileSync(route, 'utf8'));
      expect(code.match(/\b_request\b/g), name).toHaveLength(1);
      expect(code, name).not.toMatch(/\brequest\b/);
      expect(code, name).toMatch(/await params/);
      expect(code, name).not.toMatch(/\bnew URL\b|\.url\b|nextUrl/);
    }
  });

  it("have no `not-found`, `loading`, `error` or `layout` of their own: the site's root ones apply", () => {
    const folder = join(WEB, 'app/[username]');
    const files = readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .sort();
    // The two pages and, since P1.5, the two text routes (docs/design/identity-machine.md, section 15, item 3): nothing else.
    expect(files).toEqual(['page.tsx', 'page.tsx', 'route.ts', 'route.ts']);
  });
});

describe('unstable_cache', () => {
  it('appears only in tagPage, once', () => {
    const using = websiteSources(WEB).filter((file) =>
      /\bunstable_cache\b/.test(withoutComments(readFileSync(file, 'utf8'))),
    );
    expect(using.map((file) => relative(WEB, file))).toEqual(['lib/identity/tags.ts']);
    const code = withoutComments(readFileSync(join(WEB, 'lib/identity/tags.ts'), 'utf8'));
    expect(code.match(/\bunstable_cache\s*\(/g)).toHaveLength(1);
    const start = code.indexOf('export async function tagPage');
    expect(start).toBeGreaterThan(-1);
    expect(code.slice(start)).toMatch(/\bunstable_cache\s*\(/);
    expect(code.slice(0, start)).not.toMatch(/\bunstable_cache\s*\(/);
  });
});

describe('the checks above can fail', () => {
  it('name each thing a static page may not do, and nothing in a comment', () => {
    expect(forbiddenIn("import { cookies } from 'next/headers';")).toContain(
      'an import of next/headers',
    );
    expect(forbiddenIn('const jar = await cookies();')).toContain('a call of cookies()');
    expect(forbiddenIn('const h = await headers();')).toContain('a call of headers()');
    expect(forbiddenIn('(await draftMode()).isEnabled')).toContain('a call of draftMode()');
    expect(forbiddenIn('await connection();')).toContain('a call of connection()');
    expect(forbiddenIn('export default function P({ searchParams }) {}')).toContain('searchParams');
    expect(
      forbiddenIn('export default function P(props) { return props.searchParams; }'),
    ).toContain('searchParams');
    expect(forbiddenIn('const { searchParams } = props;', false)).toContain('searchParams');
    // A URL's own property is the loose rule's to allow, and only there.
    expect(forbiddenIn('new URL(x).searchParams.delete(k)', false)).toEqual([]);
    expect(forbiddenIn('new URL(x).searchParams.delete(k)', true)).toContain('searchParams');
    expect(forbiddenIn("const x = await import('next/headers');")).toContain(
      'an import of next/headers',
    );
    // Prose, a property and a parameter are not a read.
    expect(
      forbiddenIn(
        '// never cookies() or headers() or searchParams\n/* connection() */ const a = request.headers.get("x"); function f(headers: Headers) {}',
      ),
    ).toEqual([]);
  });

  it('read the imports of a file, whatever form they take', () => {
    expect(
      importsOf(
        "import a from './a.ts'; import { b } from '@/lib/b.ts'; export { c } from '../c.ts'; import './d.ts'; const e = await import('./e.ts'); // import x from './no.ts'",
      ).sort(),
    ).toEqual(['../c.ts', './a.ts', './d.ts', './e.ts', '@/lib/b.ts']);
  });

  it("find the routes' files through a chain of imports (a walk that stopped at the first file would see no helper)", () => {
    const { files } = reached([join(WEB, 'lib/identity/serve.tsx')]);
    expect(files.map((file) => relative(WEB, file))).toContain('lib/identity/tags.ts');
    expect(files.map((file) => relative(WEB, file))).toContain('../packages/db/src/transaction.ts');
  });
});
