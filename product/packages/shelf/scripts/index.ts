import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checked } from '../src/shape.ts';
import { cardOf } from '../src/shelf.ts';

/**
 * Writes `src/made/` from `records/` and `files/`: the lists that let the server hold all records, a browser fetch one, and the
 * marketplace show all cards without either. Run it after records came or changed: `pnpm --filter @hrizzup/shelf index`. A test
 * fails when it is behind.
 */
const root = join(import.meta.dirname, '..');
const names = (folder: string) =>
  readdirSync(join(root, folder))
    .filter((name) => name.endsWith('.json'))
    .sort();
const at = (name: string) => name.replace('--', '/').replace(/\.json$/, '');
const head = '// Written by scripts/index.ts from records/ and files/. Never by hand.\n';

export function made(): { readonly [file: string]: string } {
  const records = names('records').map(
    (name) =>
      [name, checked(JSON.parse(readFileSync(join(root, 'records', name), 'utf8')))] as const,
  );
  const newest = new Map<string, (typeof records)[number][1]>();
  for (const [, record] of records)
    if ((newest.get(record.key)?.version ?? 0) < record.version) newest.set(record.key, record);
  const loads = (folder: string) =>
    names(folder)
      .map((name) => `  '${at(name)}': () => import('../../${folder}/${name}'),`)
      .join('\n');
  return {
    'cards.json': `[\n${[...newest.values()].map((one) => JSON.stringify(cardOf(one))).join(',\n')}\n]\n`,
    'all.ts': `${head}${records.map(([name], n) => `import r${n} from '../../records/${name}' with { type: 'json' };`).join('\n')}\n\nexport const records: readonly unknown[] = [${records.map((_, n) => `r${n}`).join(', ')}];\n`,
    'load.ts': `${head}type Load = () => Promise<{ default: unknown }>;\n\nexport const loads: { readonly [name: string]: Load } = {\n${loads('records')}\n};\n`,
    'files.ts': `${head}type Load = () => Promise<{ default: unknown }>;\n\nexport const files: { readonly [name: string]: Load } = {\n${loads('files')}\n};\n`,
  };
}

if (import.meta.main)
  for (const [name, text] of Object.entries(made()))
    writeFileSync(join(root, 'src/made', name), text);
