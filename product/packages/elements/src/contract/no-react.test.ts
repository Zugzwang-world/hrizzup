import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Every file `entry` reaches through relative imports and re-exports (type-only ones too), and every package it imports. */
function walk(entry: string): { files: string[]; packages: string[] } {
  const files = new Set<string>();
  const packages = new Set<string>();
  const visit = (file: string): void => {
    if (files.has(file)) return;
    files.add(file);
    const text = readFileSync(file, 'utf8');
    const specifiers = [
      // import ... from 'x', export ... from 'x' (a statement starts a line and ends at its semicolon)
      ...text.matchAll(/^(?:import|export)\s[^;]*?(?<=\s)from\s*['"]([^'"]+)['"]/gm),
      // import 'x'
      ...text.matchAll(/^import\s*['"]([^'"]+)['"]/gm),
      // import('x')
      ...text.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g),
    ];
    for (const match of specifiers) {
      const target = match[1] as string;
      if (target.startsWith('.')) {
        const resolved = resolve(dirname(file), target);
        visit(existsSync(resolved) ? resolved : `${resolved}.ts`);
      } else {
        packages.add(target);
      }
    }
  };
  visit(entry);
  return {
    files: [...files].map((file) => relative(SRC, file)).sort(),
    packages: [...packages].sort(),
  };
}

/** T19: the contract imports no React, no view, no behaviour and nothing under render/. */
describe('the contract\u2019s entry', () => {
  const { files, packages } = walk(join(SRC, 'index.ts'));

  it('reaches no .tsx file', () => {
    expect(files.filter((file) => file.endsWith('.tsx'))).toEqual([]);
  });

  it('imports no package at all, React least of all', () => {
    expect(packages).toEqual([]);
  });

  it('reaches nothing under views/, behaviours/, render/ or generated/', () => {
    expect(files.filter((file) => /^(views|behaviours|render|generated)\//.test(file))).toEqual([]);
  });

  it('does reach the contract and the records, so the walk proves something', () => {
    expect(files).toContain('contract/check.ts');
    expect(files).toContain('contract/links-of.ts');
    expect(files).toContain('records/content/about-me-card/v1.ts');
    expect(files.length).toBeGreaterThan(20);
  });

  it('is the one place the fixtures\u2019 subpath export starts, and the fixtures hold no package either', () => {
    const fixtures = walk(join(SRC, 'contract', 'fixtures', 'index.ts'));
    expect(fixtures.packages).toEqual([]);
    expect(fixtures.files.filter((file) => file.endsWith('.tsx'))).toEqual([]);
  });
});
