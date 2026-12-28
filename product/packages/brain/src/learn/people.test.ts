import { describe, expect, it } from 'vitest';
import { dayOf, people, reads } from '../fixtures/people.ts';
import { onesOf, type Read, read } from './people.ts';

/** How many people so many records are, and how many records the biggest of them holds. */
const ones = (records: readonly Read[]): [people: number, most: number] => {
  const all = onesOf(read(records));
  return [all.length, Math.max(...all.map(({ records: some }) => some.length))];
};

/** One long page, and slices of it, each a few things further on and so mostly the same as the last. */
function slices() {
  const [page] = people(1, 'chain', { hand: 1, most: 90 }) as [Read];
  const cut = (from: number, to: number): Read => ({
    ...page,
    digest: { ...page.digest, things: page.digest.things.slice(from, to) },
  });
  // Each of them comes on a day of its own, in this order, from nobody else's address.
  const asks = (...them: Read[]) =>
    them.map((one, i) => ({ ...one, voice: i + 1, crowd: i + 1, came: dayOf(i) }));
  return { page, cut, asks };
}

describe('who counts as one person', () => {
  it('takes honest beginners for different people, however alike their small pages are', () => {
    // Three thousand people who have each put a few things down by hand: nobody copied anybody.
    for (const [seed, person] of [
      ['beginners', { hand: 1, most: 6 }],
      ['learners', { hand: 0.9, most: 12 }],
      ['everybody', {}],
    ] as const) {
      const [many, most] = ones(people(3000, seed, person));
      expect(many, seed).toBeGreaterThanOrEqual(2990);
      expect(most, seed).toBeLessThanOrEqual(2);
    }
  });

  it('joins a page to the first page of its copies and never through another copy', () => {
    const { cut, asks } = slices();
    const [first, second, third] = [cut(0, 60), cut(4, 64), cut(8, 68)] as [Read, Read, Read];
    // The second is a copy of the first, the third a copy of the second, but not of the first.
    expect(ones(asks(first, second))[0]).toBe(1);
    expect(ones(asks(second, third))[0]).toBe(1);
    expect(ones(asks(first, third))[0]).toBe(2);
    expect(ones(asks(first, second, third))).toEqual([2, 2]);
    expect(ones(asks(third, second, first))).toEqual([2, 2]);
  });

  it('still finds a copy that has something added, and takes a page with only some of it for another', () => {
    const { page, cut, asks } = slices();
    const things = page.digest.things;
    const added = {
      ...page,
      digest: { ...page.digest, things: [...things, ...things.slice(0, 3)] },
    };
    expect(ones(asks(page, added))[0]).toBe(1);
    // Seven in ten alike is two people who did much the same, never a page and its copy.
    expect(ones(asks(cut(0, 40), cut(12, 52)))[0]).toBe(2);
    expect(ones(asks(cut(0, 40), cut(2, 42)))[0]).toBe(1);
  });

  it('never takes a page with only a few ways of the hand in it for the copy of another', () => {
    const { cut, asks } = slices();
    // Two people who each put the very same three things down are two beginners, not one and its copy;
    // the same two pages grown long enough to hold a way of every kind of thing are a copy.
    expect(ones(asks(cut(0, 3), cut(0, 3)))[0]).toBe(2);
    expect(ones(asks(cut(0, 40), cut(0, 40)))[0]).toBe(1);
  });

  it('is the same whichever way round the records come', () => {
    const all = reads(people(300, 'order').map(({ digest }) => digest));
    const forward = onesOf(read(all)).map(({ records }) => records.length);
    const backward = onesOf(read(all.toReversed())).map(({ records }) => records.length);
    expect(backward).toEqual(forward);
  });
});
