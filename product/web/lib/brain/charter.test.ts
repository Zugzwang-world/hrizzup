import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Charter } from '@/components/console/brain/charter.tsx';
import { blocksOf, CHARTER } from './charter.ts';

/** The charter on the console page: the package's own file, every word of it, with none of its marks left. */

const FILE = readFileSync(new URL('../../../packages/brain/CHARTER.md', import.meta.url), 'utf8');
const wordsOf = (text: string) => text.match(/[\p{L}\p{N}’']+/gu) ?? [];
const html = renderToStaticMarkup(createElement(Charter, { text: CHARTER }));
const shown = html
  .replace(/<[^>]+>/g, ' ')
  .replaceAll('&#x27;', "'")
  .replaceAll('&quot;', '"')
  .replaceAll('&amp;', '&');

describe('the charter on the console page', () => {
  it('is the package’s own file', () => {
    expect(CHARTER).toBe(FILE);
  });

  it('is there whole, in its order', () => {
    // On a phone the table's first heading stands before each row's number, so those come once more.
    const once = (words: string[]) => words.filter((word) => word !== 'Trust').join(' ');
    expect(once(wordsOf(shown))).toBe(once(wordsOf(FILE)));
    for (const [, line] of FILE.matchAll(/^(?:\*\*)?(\d\.\d) /gm)) expect(shown).toContain(line);
  });

  it('is set, with no mark of the file left over', () => {
    expect(shown).not.toMatch(/\*\*|^#|\s_\w|\|/m);
    expect(html).toContain('<strong>');
    expect(html).toContain('<em>');
    expect(blocksOf(CHARTER).filter((one) => one.is === 'title')).toHaveLength(1);
    const table = blocksOf(CHARTER).find((one) => one.is === 'table');
    expect(table).toMatchObject({ head: { length: 3 }, rows: { length: 5 } });
  });
});
