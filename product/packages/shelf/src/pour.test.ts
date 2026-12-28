import { describe, expect, it } from 'vitest';
import { type PourItem, pour, pourInto, pourList, shorten, takes, timeIn } from './pour.ts';
import type { Recipe } from './types.ts';

const recipe: Recipe = {
  as: 'board',
  to: 'board',
  takes: 'list',
  least: 2,
  most: 3,
  map: {
    town: { of: 'name', as: 'upper' },
    time: { of: 'when', as: 'time', else: '20:00' },
    line: { of: ['note', 'price'], join: ' · ' },
    left: { of: 'count', else: 2 },
  },
  set: { platform: 1 },
  vary: { pic: ['a.webp', 'b.webp'] },
  long: { line: 14 },
};
const items: PourItem[] = [
  { id: 'i1', name: 'Rye, three days', note: 'ask for it early', price: '4.50', when: 'Sat 7:30' },
  { id: 'i2', name: 'Corn', count: 0, off: true },
  { id: 'i3', name: 'Łódź', when: '4 pm' },
  { id: 'i4', name: 'Too many' },
];

describe('pouring a list', () => {
  it('keeps the person’s ids, so that a link can hide one', () => {
    expect(pourList(items, recipe).map((one) => (one as { id: string }).id)).toEqual([
      'i1',
      'i2',
      'i3',
    ]);
  });
  it('maps, joins, shortens at a word, goes round and says what is gone', () => {
    const [first, second, third] = pourList(items, recipe);
    expect(first).toEqual({
      id: 'i1',
      town: 'RYE, THREE DAYS',
      time: '07:30',
      line: 'ask for it',
      left: 2,
      platform: 1,
      pic: 'a.webp',
    });
    expect(second).toMatchObject({ off: true, left: 0, time: '20:00', pic: 'b.webp' });
    expect(second).not.toHaveProperty('line');
    expect(third).toMatchObject({ town: 'ŁÓDŹ', time: '16:00', pic: 'a.webp' });
  });
  it('says when a list doesn’t fit, and why', () => {
    expect(takes(items.slice(0, 1), recipe)).toEqual({ ok: false, why: 'few' });
    expect(takes(items, { ...recipe, needs: ['picture'] })).toEqual({
      ok: false,
      why: 'needs',
      needs: 'picture',
    });
    expect(takes(items, recipe)).toEqual({ ok: true, left: 1 });
  });
  it('lays the poured list where it belongs, and makes way', () => {
    const both = { ...recipe, to: 'words/title', takes: 'text', also: { spike: [] } } as Recipe;
    expect(pourInto({ ...both, long: { title: 9 } }, 'Night boat to the islands')).toEqual({
      spike: [],
      words: { title: 'Night' },
    });
    expect(pourInto(both, '')).toEqual({});
    expect(pour(items.slice(0, 1), { recipes: [recipe] })).toEqual({});
    expect(Object.keys(pour(items, { recipes: [recipe] }))).toEqual(['board']);
  });
});

describe('words', () => {
  it('ends long ones at a word', () => {
    expect(shorten('  short ', 10)).toBe('short');
    expect(shorten('White, semolina underneath', 16)).toBe('White, semolina');
    expect(shorten('Donaudampfschifffahrt', 10)).toBe('Donaudampf');
    expect(shorten('🎈🎈🎈🎈', 2)).toBe('🎈🎈');
  });
  it('finds a time the way people write it', () => {
    expect(timeIn('from 7:30')).toBe('07:30');
    expect(timeIn('Fri 5 pm')).toBe('17:00');
    expect(timeIn('12.15 am')).toBe('00:15');
    expect(timeIn('every Sunday')).toBeUndefined();
  });
});
