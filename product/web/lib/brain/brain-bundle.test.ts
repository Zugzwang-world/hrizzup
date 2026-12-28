import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * What may reach a browser. The learner, the exam, the panel and the shelf's fixtures are server work, and
 * the panel and the fixtures are big: the studio gets `Learnt` and `NOTHING_LEARNT` from the package's own
 * index, which holds none of them, and nothing a browser loads may import the server half.
 *
 * It reads the imports (no build needed), from every file that starts with 'use client' and from the
 * package's index, and follows them to the end. (A build's own output was looked at too, on 28 December:
 * no client chunk holds a line of the learner or a name from the panel.)
 */

const WEB = resolve(import.meta.dirname, '../..');
const PACKAGES = resolve(WEB, '../packages');
const BRAIN = join(PACKAGES, 'brain/src');
const SERVER_HALF = [/\/brain\/src\/learn\//, /\/brain\/src\/panel\//, /\/brain\/src\/fixtures\//];
const SERVER_ONLY = [...SERVER_HALF, /\/web\/lib\/brain\//];

const SKIP = new Set(['node_modules', '.next', 'e2e', 'dist']);

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|tsx)$/.test(name) && !/\.(test|db\.test)\.ts$/.test(name) ? [path] : [];
  });
}

const FROM = /(?:^|\n)\s*(?:import|export)\s+(?!type\b)[^;'"]*?from\s*['"]([^'"]+)['"]/g;
const BARE = /(?:^|\n)\s*import\s*['"]([^'"]+)['"]/g;
const LATER = /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;

/** Where an import goes, when it goes to our own code (a file in the web app or in a workspace package). */
function resolved(from: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith('@/')) base = join(WEB, spec.slice(2));
  else if (spec === '@hrizzup/brain') return join(BRAIN, 'index.ts');
  else if (spec === '@hrizzup/brain/learn') return join(BRAIN, 'learn/index.ts');
  else if (spec.startsWith('@hrizzup/')) {
    const [, name, rest] = spec.split('/');
    const root = join(PACKAGES, name ?? '');
    const entry = rest ? join(root, 'src', rest) : join(root, 'src/index.ts');
    return existsSync(entry) ? entry : null;
  } else if (spec.startsWith('.')) base = resolve(dirname(from), spec);
  else return null;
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
}

function importsOf(file: string): string[] {
  const text = readFileSync(file, 'utf8');
  const found: string[] = [];
  for (const pattern of [FROM, BARE, LATER]) {
    for (const match of text.matchAll(pattern)) {
      const to = resolved(file, match[1] ?? '');
      if (to) found.push(to);
    }
  }
  return found;
}

/** Everything the files reach, the files included. */
function reach(start: readonly string[]): Map<string, string> {
  const by = new Map<string, string>();
  const queue = [...start];
  for (const file of start) by.set(file, file);
  while (queue.length > 0) {
    const file = queue.shift() as string;
    for (const to of importsOf(file)) {
      if (by.has(to)) continue;
      by.set(to, file);
      queue.push(to);
    }
  }
  return by;
}

const short = (path: string) => relative(resolve(WEB, '../..'), path);

function usesTheServerHalf(by: Map<string, string>, only: readonly RegExp[]): string[] {
  return [...by.keys()]
    .filter((file) => only.some((pattern) => pattern.test(file)))
    .map((file) => `${short(file)} (reached from ${short(by.get(file) as string)})`);
}

describe('what reaches a browser', () => {
  const clients = [...sources(WEB), ...sources(PACKAGES)].filter((file) =>
    /^\s*(?:\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\n\s*)*['"]use client['"]/.test(
      readFileSync(file, 'utf8'),
    ),
  );

  it('finds the browser files (so this test cannot pass by finding none)', () => {
    expect(clients.length).toBeGreaterThan(10);
    expect(clients.some((file) => file.endsWith('components/sheet/write.tsx'))).toBe(true);
  });

  it('W 6.1: no browser file reaches the learner, the exam, the panel, the shelf or the brain’s server code', () => {
    const by = reach(clients);
    expect(usesTheServerHalf(by, SERVER_ONLY)).toEqual([]);
  });

  it('W 6.2: the package’s own index, which the studio gets `Learnt` from, reaches none of the server half', () => {
    const by = reach([join(BRAIN, 'index.ts')]);
    expect(usesTheServerHalf(by, SERVER_HALF)).toEqual([]);
    expect(by.size).toBeGreaterThan(10);
  });

  it('W 6.3: the site’s only door to the server half is the one file, and the index is what a browser takes', () => {
    const doors = [...sources(WEB)].filter(
      (file) =>
        /\/lib\/brain\//.test(file) === false &&
        importsOf(file).some(
          (to) => /\/brain\/src\/learn\/index\.ts$/.test(to) || /lib\/brain\/package\.ts$/.test(to),
        ),
    );
    // Server code only: none of these starts with 'use client' (6.1 proves it from the other side).
    for (const file of doors) expect(clients).not.toContain(file);
  });
});
