import { describe, expect, it } from 'vitest';
import { shelf } from './all.ts';
import { fieldsOf, keptBackIn } from './kept-back.ts';
import { records } from './made/all.ts';
import type { ElementRecord } from './types.ts';

const all = records as readonly ElementRecord[];

/** How a question for a price, or for a way to reach somebody, is worded. */
const ASKS = {
  prices: /\b(?:costs?|prices?|paid|how much)\b/i,
  reach:
    /\b(?:tele)?phone number\b|\btelephone\b|\bring\?|\bmay ring\b|\bto call\b|\bwrite to them\b|\bnumber or address\b|\bfind you\?|\bwhatsapp\b|\be-?mail\b|\bwhere is it\?$|\bon a map\b|\bhow does one get in\b/i,
};
/** Sounds like one and isn't. */
const ISNT: readonly string[] = [
  'core/lookbook sizes/*/is',
  'small/eleven-left words/free',
  'small/for-how-many needs/*/much',
  'small/for-how-many recipes/*/needs/*/much',
  // other people's places, not the owner's own
  'small/still-dripping friends/*/to',
  'small/the-map-i-draw places/*/link',
  'small/the-sampler words/unpaid',
  'small/will-it-fit numbers/split',
];

describe('what a link can keep back of an element', () => {
  it.each(['prices', 'reach'] as const)('is every field that asks for it: %s', (what) => {
    const missed = all.flatMap((record) => {
      const kept = keptBackIn(record, what);
      return fieldsOf(record)
        .filter(([, one]) => one.kind !== 'list' && one.kind !== 'group')
        .filter(([, one]) => ASKS[what].test(`${one.ask ?? ''} ${one.label ?? ''}`))
        .map(([path]) => path)
        .filter((path) => !kept.has(path))
        .map((path) => `${record.key} ${path}`);
    });
    expect(missed.filter((one) => !ISNT.includes(one))).toEqual([]);
  });

  it('names only fields there are, or that a recipe fills', () => {
    for (const record of all) {
      const poured = (record.recipes ?? []).flatMap((recipe) =>
        Object.keys(recipe.map ?? {}).map((field) => `${recipe.to}/*/${field}`),
      );
      const paths = new Set([...fieldsOf(record).map(([path]) => path), ...poured]);
      for (const what of ['prices', 'reach'] as const) {
        for (const path of keptBackIn(record, what)) expect(paths, record.key).toContain(path);
      }
    }
  });

  it('finds the ones that say it in other words', () => {
    const kept = (key: string, what: 'prices' | 'reach') =>
      [...keptBackIn(shelf.get(key) as ElementRecord, what)].sort();
    expect(kept('small/everything-on-offer', 'prices')).toEqual(['offers/*/price', 'offers/*/was']);
    expect(kept('small/whos-awake', 'reach')).toEqual(['people/*/tel', 'people/*/write']);
    expect(kept('small/tear-one-off', 'reach')).toEqual(['notes/*/phone']);
  });
});
