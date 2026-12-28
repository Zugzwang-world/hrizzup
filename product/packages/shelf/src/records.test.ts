import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { made } from '../scripts/index.ts';
import { shelf } from './all.ts';
import { filesOf, names } from './files.ts';
import { load, loadCards } from './load.ts';
import { FileLines, RecordShape } from './shape.ts';
import { find } from './shelf.ts';
import type { ElementRecord, Field, Fields } from './types.ts';

const root = join(import.meta.dirname, '..');
const all = readdirSync(join(root, 'records')).map(
  (name) =>
    [name, JSON.parse(readFileSync(join(root, 'records', name), 'utf8')) as ElementRecord] as const,
);
const fieldAt = (fields: Fields, at: string): Field | undefined => {
  const [group = '', name] = at.split('/');
  const one = fields[group];
  return name === undefined ? one : one?.kind === 'group' ? one.fields[name] : undefined;
};

describe.each(all)('%s', (file, record) => {
  it('has the shape of a record, under its own name', () => {
    expect(RecordShape.safeParse(record).error?.issues ?? []).toEqual([]);
    expect(file).toBe(`${record.key.replace('/', '--')}@${record.version}.json`);
  });
  it('pours only into fields it has', () => {
    const both = { ...record.look, ...record.fill };
    for (const at of record.starts) expect(fieldAt(both, at), at).toBeDefined();
    const seen = new Set<string>();
    for (const recipe of record.recipes ?? []) {
      expect(seen.has(recipe.as), `two recipes called ${recipe.as}`).toBe(false);
      seen.add(recipe.as);
      const field = fieldAt(record.fill, recipe.to) ?? fieldAt(record.look, recipe.to);
      expect(field, recipe.to).toBeDefined();
      if (['list', 'links', 'pictures'].includes(recipe.takes)) expect(field?.kind).toBe('list');
      expect(recipe.most ?? 60).toBeGreaterThanOrEqual(recipe.least ?? 1);
    }
  });
  it('has its files on the gate’s list', async () => {
    const files = await filesOf(`${record.key}@${record.version}`);
    expect(FileLines.safeParse(files).success).toBe(true);
    const paths = new Set(files?.map(([path]) => path));
    const { front, full, print, still } = record;
    for (const file of [
      front?.file,
      full?.file,
      print?.file,
      still?.narrow,
      still?.wide,
      still?.big,
    ])
      if (file) expect(paths.has(file), file).toBe(true);
  });
});

describe('the shelf', () => {
  it('is written up to date (pnpm --filter @hrizzup/shelf index)', () => {
    for (const [name, text] of Object.entries(made()))
      expect(readFileSync(join(root, 'src/made', name), 'utf8') === text, name).toBe(true);
  });
  it('finds an element by key, newest first, and one record alone', async () => {
    expect(shelf.get('small/eleven-left')?.name).toBe('Eleven left');
    expect(shelf.get('small/eleven-left', 999)).toBeUndefined();
    expect((await load('small/eleven-left'))?.key).toBe('small/eleven-left');
    expect(await load('small/none')).toBeNull();
    expect(await load('constructor')).toBeNull();
    expect((await loadCards()).length).toBe(shelf.cards.length);
    expect(await filesOf('toString')).toBeNull();
    expect(names()).toContain('kit/small@1');
  });
  it('looks through the cards', () => {
    expect(find(shelf.cards, { takes: 'list' }).length).toBeGreaterThan(40);
    expect(find(shelf.cards, { for: 'baker' }).map((card) => card.key)).toContain(
      'small/eleven-left',
    );
    expect(find(shelf.cards, { group: 'music', mood: 'no such mood' })).toEqual([]);
  });
});
