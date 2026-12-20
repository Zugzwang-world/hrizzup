import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

/**
 * T32's second half (design, section 16): what `BehaviourHost` brings to the browser. Walking its imports,
 * static and dynamic (`import type` aside, which never reaches a bundle), reaches only `react` and files under
 * `behaviours/`, and no behaviour imports anything but types. So the registry, a record, a view, generated CSS
 * and contract code can't reach the browser through it.
 */

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Every file `entry` reaches through value imports (static, `export from`, dynamic), and every package it names. */
function walk(entry: string): { files: string[]; packages: string[] } {
  const files = new Set<string>();
  const packages = new Set<string>();
  const visit = (file: string): void => {
    if (files.has(file)) return;
    files.add(file);
    const text = readFileSync(file, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:])\/\/.*$/gm, '$1');
    const specifiers = [
      // import a from 'x', import { a } from 'x', export { a } from 'x': not `import type` or `export type`
      ...text.matchAll(/^(?:import|export)\s+(?!type\b)[^;]*?\bfrom\s*['"]([^'"]+)['"]/gm),
      // import 'x'
      ...text.matchAll(/^import\s*['"]([^'"]+)['"]/gm),
      // import('x')
      ...text.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g),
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

describe('what BehaviourHost brings to the browser', () => {
  const graph = walk(join(SRC, 'render', 'behaviour-host.tsx'));

  it('is react, the loaders and the behaviours, and nothing else', () => {
    expect(graph.packages).toEqual(['react']);
    expect(graph.files).toEqual([
      'behaviours/content/blog-post-list/v1.ts',
      'behaviours/index.ts',
      'behaviours/widgets/moon-phase/v1.ts',
      'render/behaviour-host.tsx',
    ]);
  });

  it('never reaches the registry, a record, the contract, generated CSS, a view or the rest of render/', () => {
    expect(
      graph.files.filter(
        (file) =>
          /^(records|contract|generated|views)\//.test(file) ||
          (/^render\//.test(file) && file !== 'render/behaviour-host.tsx'),
      ),
    ).toEqual([]);
  });

  it('is a client component, and the only one in render/', () => {
    const entry = readFileSync(join(SRC, 'render', 'behaviour-host.tsx'), 'utf8');
    expect(entry.startsWith("'use client';")).toBe(true);
    for (const name of [
      'placed.tsx',
      'styles.tsx',
      'slot.tsx',
      'prepare.ts',
      'index.ts',
      'host.ts',
    ]) {
      expect(readFileSync(join(SRC, 'render', name), 'utf8')).not.toMatch(/['"]use client['"]/);
    }
  });
});

describe('the walk itself', () => {
  const folder = mkdtempSync(join(tmpdir(), 'hrizzup-graph-'));
  afterAll(() => rmSync(folder, { recursive: true, force: true }));
  const write = (name: string, text: string) => {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), text);
  };

  it('follows static, re-exported and dynamic imports, and leaves out type imports', () => {
    write(
      'entry.ts',
      "import { a } from './a.ts';\nexport { b } from './b.ts';\nconst c = () => import('./c.ts');\nimport type { T } from './types.ts';\nexport type { U } from './types2.ts';\nimport x from 'pkg-one';\n",
    );
    for (const name of ['a.ts', 'b.ts', 'c.ts', 'types.ts', 'types2.ts'])
      write(name, `export const a = '${name}';\nexport const b = 1;\n`);
    write('b.ts', "import 'pkg-two';\nexport const b = 1;\n");
    const { files, packages } = walk(join(folder, 'entry.ts'));
    expect(files.map((file) => file.split('/').pop()).sort()).toEqual([
      'a.ts',
      'b.ts',
      'c.ts',
      'entry.ts',
    ]);
    expect(packages).toEqual(['pkg-one', 'pkg-two']);
  });
});
