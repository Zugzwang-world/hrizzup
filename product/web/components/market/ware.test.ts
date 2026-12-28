import { words } from '@hrizzup/brain';
import { describe, expect, it } from 'vitest';
import { lists, market, phrase, plainly } from '@/content/words/market.ts';
import { hrefOf, isWish, lay, matching, nearly, PARTS, type Ware, wordsThere } from './ware.ts';

const ware = (
  slug: string,
  change: Omit<Partial<Ware>, 'card'> & { card?: Partial<Ware['card']> } = {},
): Ware =>
  ({
    kind: 'element',
    slug,
    name: slug,
    says: slug,
    still: { narrow: 'narrow.webp', wide: 'wide.webp' },
    shape: { narrow: 0.63, wide: 1.6 },
    ...change,
    card: { job: [], mood: [], colours: [], goes: [], kind: 'scene', ...change.card },
  }) as Ware;

const song = ware('song', { card: { job: ['my music'], mood: ['tender'], colours: ['red'] } });
const drum = ware('drum', { card: { job: ['my music'], mood: ['loud'], colours: ['blue'] } });
const cat = ware('cat', { card: { job: ['who I am'], mood: ['tender'], goes: ['animals'] } });
const all = [song, drum, cat];

describe('looking for something', () => {
  it('asks for nothing at first, and everything is there', () => {
    expect(isWish({})).toBe(false);
    expect(matching(all, {})).toEqual(all);
  });

  it('finds what is all of it', () => {
    expect(matching(all, { job: 'my music' })).toEqual([song, drum]);
    expect(matching(all, { job: 'my music', mood: 'tender' })).toEqual([song]);
    expect(matching(all, { goes: 'animals', colour: 'red' })).toEqual([]);
  });

  it('comes close when nothing is all of it, and says so only then', () => {
    expect(nearly(all, { job: 'my music', colour: 'green' })).toEqual([song, drum]);
    expect(nearly(all, { colour: 'green' })).toEqual([]);
  });

  it('offers only words that lead somewhere, in the order of the list', () => {
    expect(wordsThere(all, 'colour', ['blue', 'green', 'red'])).toEqual(['blue', 'red']);
  });
});

describe('the words of the sentence', () => {
  it('knows every word of the brain, and no other', () => {
    expect(lists.job.toSorted()).toEqual([...words.JOBS].toSorted());
    expect(lists.goes.toSorted()).toEqual([...words.GOES].toSorted());
    expect(lists.mood.toSorted()).toEqual([...words.MOODS].toSorted());
    expect(lists.colour.toSorted()).toEqual([...words.COLOURS].toSorted());
  });

  it('gives each its place in a sentence and in a list', () => {
    for (const part of PARTS) {
      for (const word of lists[part]) {
        expect(phrase(part, word)).not.toBe('');
        expect(plainly(part, word)).toMatch(/^\p{Lu}/u);
      }
    }
  });

  it('has a shelf only for jobs there are', () => {
    for (const job of Object.keys(market.shelves)) expect(lists.job).toContain(job);
  });
});

describe('a wall', () => {
  it('shows a wide one, then two tall ones, and so on', () => {
    const seven = Array.from({ length: 7 }, (_, at) => ware(`${at}`));
    expect(lay(seven).map(({ shape }) => shape)).toEqual([
      'wide',
      'narrow',
      'narrow',
      'wide',
      'narrow',
      'narrow',
      'wide',
    ]);
  });

  it('keeps an object upright, and shows what there is of the others', () => {
    expect(lay([ware('cup', { object: true })])[0]?.shape).toBe('narrow');
    expect(lay([song, ware('film', { still: { wide: 'wide.webp' } })])[1]?.shape).toBe('wide');
  });

  it('gives each thing an address of its own', () => {
    expect(hrefOf(song)).toBe('/market/element/song');
  });
});
