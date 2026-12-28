import { describe, expect, it } from 'vitest';
import type { PourItem } from './pour.ts';
import { sortOf } from './sort.ts';

const lines = (many: number, more: (n: number) => Partial<PourItem> = () => ({})): PourItem[] =>
  Array.from({ length: many }, (_, n) => ({ id: `i_${n}`, name: `line ${n}`, ...more(n) }));
const plain = lines(3);

describe('what a list is about', () => {
  it.each([
    ['', lines(3, () => ({ sound: 'f_1' })), 'songs'],
    ['', lines(3, () => ({ link: 'https://mo.bandcamp.com/track/rain' })), 'songs'],
    ['Set list for Friday', plain, 'songs'],
    ['Songs I play when it rains', plain, 'songs'],
    ['On the counter', lines(3, (n) => ({ price: n === 0 ? '' : '€4' })), 'sale'],
    ['Books for sale', lines(3, () => ({ price: '€4' })), 'sale'],
    ['Classes', lines(3, () => ({ when: 'every Tuesday, 7 pm' })), 'days'],
    ['Gigs', lines(3, (n) => ({ when: ['12.10.', '3 March', '2027-10-12'][n] })), 'days'],
    ['The team', plain, 'people'],
    ['My family', lines(3, () => ({ when: 'born 1984' })), 'people'],
    ['Stops: summer', lines(3, () => ({ when: '7:30' })), 'places'],
    ['Trips 2027', plain, 'places'],
    ['Things I love', plain, 'loves'],
    ['Films', plain, 'loves'],
    ['Still to do', plain, 'wanted'],
    ['Missing pieces', plain, 'wanted'],
    ['Projects in wood', lines(3, () => ({ when: 'March 2027' })), 'works'],
    ['What I made', plain, 'works'],
    ['Sayings of my grandmother', plain, 'words'],
  ] as const)('%s → %s', (name, items, sort) => {
    expect(sortOf({ name, items })).toBe(sort);
  });

  it('guesses nothing where nothing says it', () => {
    for (const name of ['', 'On the shelf', 'Family recipes', 'Band merch', 'Bookkeeping'])
      expect(sortOf({ name, items: plain }), name).toBeUndefined();
    // one line in three isn't most of them, and a film link isn't music
    expect(
      sortOf({ name: '', items: lines(3, (n) => (n ? {} : { price: '€4' })) }),
    ).toBeUndefined();
    expect(
      sortOf({ name: '', items: lines(2, () => ({ link: 'https://notspotify.com/x' })) }),
    ).toBeUndefined();
    expect(sortOf({ name: '', items: [] })).toBeUndefined();
  });
});
