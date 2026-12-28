import { describe, expect, it } from 'vitest';
import {
  numberIn,
  type PourItem,
  pour,
  pourInto,
  pourList,
  shorten,
  takes,
  timeIn,
} from './pour.ts';
import type { Json, Recipe } from './types.ts';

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
  it('maps, joins, shortens at a word and says what is gone', () => {
    const [first, second, third] = pourList(items, recipe);
    expect(first).toEqual({
      id: 'i1',
      town: 'RYE, THREE DAYS',
      time: '07:30',
      line: 'ask for it…',
      left: 2,
      platform: 1,
      pic: expect.stringMatching(/^[ab]\.webp$/),
    });
    expect(second).toMatchObject({ off: true, left: 0, time: '20:00' });
    expect(second).not.toHaveProperty('line');
    expect(third).toMatchObject({ town: 'ŁÓDŹ', time: '16:00' });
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
      words: { title: 'Night…' },
    });
    expect(pourInto(both, '')).toEqual({});
    expect(pour(items.slice(0, 1), { recipes: [recipe] })).toEqual({});
    expect(Object.keys(pour(items, { recipes: [recipe] }))).toEqual(['board']);
  });
  it('keeps the words that make way in the same group as what is poured', () => {
    const into = { ...recipe, to: 'words/title', takes: 'text' } as Recipe;
    expect(pourInto({ ...into, also: { words: { tag: '', title: 'x' } } }, 'Rye')).toEqual({
      words: { tag: '', title: 'Rye' },
    });
  });
  it('pours nothing for a recipe there is none of', () => {
    expect(pour(items, { recipes: [recipe] }, 'nailed')).toEqual({});
    expect(Object.keys(pour(items, { recipes: [recipe] }, 'board'))).toEqual(['board']);
  });
  it('takes only the sorts of list a recipe names', () => {
    const songs: Recipe = { as: 'songs', to: 'songs', takes: 'list', sorts: ['songs'] };
    expect(takes(items, songs, 'songs')).toEqual({ ok: true, left: 0 });
    expect(takes(items, songs, 'sale')).toEqual({ ok: false, why: 'sort' });
    expect(takes(items, songs)).toEqual({ ok: false, why: 'sort' });
    const heard = items.map((item) => ({ ...item, sound: 'f_1' }));
    expect(Object.keys(pour(heard, { recipes: [songs] }))).toEqual(['songs']);
    expect(pour(items, { recipes: [songs] })).toEqual({});
  });
});

describe('the element’s own pictures', () => {
  const pics = (list: readonly PourItem[], many: number) =>
    pourList(list, {
      as: 'x',
      to: 'x',
      takes: 'list',
      vary: {
        pic: Array.from({ length: many }, (_, n) => n),
        half: Array.from({ length: many }, (_, n) => `h${n}`),
      },
    }).map((one) => one as { id: string; pic: number; half: string });
  const people = Array.from({ length: 12 }, (_, n) => ({ id: `i_${n * 7919}`, name: `${n}` }));
  /** How many keep their picture when this list becomes that one. */
  const kept = (was: readonly PourItem[], is: readonly PourItem[], many: number) => {
    const before = new Map(pics(was, many).map((one) => [one.id, one.pic]));
    return pics(is, many).filter((one) => before.get(one.id) === one.pic).length;
  };

  it('stay with their item when others go or come', () => {
    const extra = { id: 'i_new', name: 'new' };
    for (const many of [5, 12, 24]) expect(kept(people, [...people, extra], many)).toBe(12);
    // going by its place, every one of them would change
    expect(kept(people, people.slice(1), 24)).toBeGreaterThanOrEqual(9);
    const five = people.slice(0, 5);
    let stayed = 0;
    for (let gone = 0; gone < 5; gone += 1) stayed += kept(five, five.toSpliced(gone, 1), 5);
    expect(stayed).toBeGreaterThanOrEqual(12); // of 20
  });
  it('come once each before one comes twice, and lists of one length go together', () => {
    const all = pics(people, 5);
    expect(new Set(all.slice(0, 5).map((one) => one.pic)).size).toBe(5);
    expect(new Set(all.slice(5, 10).map((one) => one.pic)).size).toBe(5);
    for (const one of all) expect(one.half).toBe(`h${one.pic}`);
  });
  it('are the same for the same list wherever it stands', () => {
    expect(pics(people, 5)).toEqual(pics(people, 5));
  });
});

describe('prices and numbers', () => {
  const line = (item: Partial<PourItem>, from: NonNullable<Recipe['map']>[string]): Json =>
    (
      pourList([{ id: 'i', name: 'Rye', ...item }], {
        as: 'x',
        to: 'x',
        takes: 'list',
        map: { line: from },
      })[0] as { line: Json }
    ).line;

  it('says “free” for a price that says nothing but 0', () => {
    for (const price of ['0', '€0', '0.00', '0,-', '0 kr'])
      expect(line({ price }, 'price'), price).toBe('free');
    for (const price of ['€10', '0.50', 'from 0', 'by weight'])
      expect(line({ price }, 'price'), price).toBe(price);
    expect(line({ price: '0' }, { of: ['name', 'price'] })).toBe('Rye, free');
    expect(line({ price: '0' }, { of: 'price', as: 'upper' })).toBe('FREE');
    expect(line({ price: '0' }, { of: 'price', as: 'number' })).toBe(0);
  });
  it('leaves a bare number out of a line of words', () => {
    expect(line({ price: '4.50', count: 3 }, { of: ['name', 'price', 'count'] })).toBe('Rye');
    expect(line({ price: '€4.50' }, { of: ['name', 'price'] })).toBe('Rye, €4.50');
    expect(line({ when: '1984', price: '4' }, { of: ['when', 'price'] })).toBe('1984');
    expect(line({ price: '4.50' }, 'price')).toBe('4.50');
  });
  it('reads a number the way people write it', () => {
    for (const [words, number] of [
      ['1,200', 1200],
      ['€1,250.00', 1250],
      ['1.250,00', 1250],
      ['.50', 0.5],
      ['4,50', 4.5],
      ['€ 4.50 each', 4.5],
      ['1.250.000', 1_250_000],
      ['0.125', 0.125],
      ["CHF 1'250.50", 1250.5],
      ['No.5', 5],
      ['born 1984', 1984],
      ['7-9', 7],
      ['-5', -5],
      ['none', undefined],
    ] as const)
      expect(numberIn(words), words).toBe(number);
    expect(line({ count: 1.234 }, { of: 'count', as: 'number' })).toBe(1.234);
  });
});

describe('words', () => {
  it('ends long ones at a word, and says that there was more', () => {
    expect(shorten('  short ', 10)).toBe('short');
    expect(shorten('White, semolina underneath', 16)).toBe('White, semolina…');
    expect(shorten('White, semolina underneath', 15)).toBe('White…');
    expect(shorten('Donaudampfschifffahrt', 10)).toBe('Donaudamp…');
  });
  it('never cuts inside a sign', () => {
    const family = '👨‍👩‍👧‍👦';
    expect(shorten('🎈🎈🎈🎈', 2)).toBe('🎈…');
    expect(shorten(family.repeat(3), 2)).toBe(`${family}…`);
    expect(shorten('🇹🇭🇩🇪🇫🇷', 2)).toBe('🇹🇭…');
    expect(shorten('น้ำน้ำน้ำ', 2)).toBe('น้ำ…');
    expect(shorten(family, 1)).toBe(family);
  });
  it('never ends on a little word', () => {
    expect(shorten('Bread with the seeds of summer', 18)).toBe('Bread…');
    expect(shorten('A walk by the sea and back', 21)).toBe('A walk by the sea…');
    expect(shorten('Salt & pepper', 7)).toBe('Salt…');
    expect(shorten('To be or not to be', 5)).toBe('To b…');
  });
  it('finds a time the way people write it', () => {
    for (const [words, time] of [
      ['from 7:30', '07:30'],
      ['Fri 5 pm', '17:00'],
      ['12.15 am', '00:15'],
      ['7:30 p.m.', '19:30'],
      ['7-9 pm', '19:00'],
      ['7 to 9 pm', '19:00'],
      ['7:30–9 pm', '19:30'],
      ['11-2 pm', '11:00'],
      ['12-2 pm', '12:00'],
      ['10 pm - 2 am', '22:00'],
      ['19:30 (kitchen till 9 pm)', '19:30'],
      ['7.30 Uhr', '07:30'],
      ['Sat 12.10. 19.30', '19:30'],
      ['12.10.2027, 8:15', '08:15'],
      ['Doors at 19.30.', '19:30'],
      ['12.10.2027', undefined],
      ['12.10.', undefined],
      ['7 Uhr', undefined],
      ['every Sunday', undefined],
      ['7 Amsterdam', undefined],
    ] as const)
      expect(timeIn(words), words).toBe(time);
  });
});
