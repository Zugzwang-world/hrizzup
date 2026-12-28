import { describe, expect, it } from 'vitest';
import { PAGES } from './fixtures/pages.ts';
import { PATTERNS } from './knowledge/patterns.ts';
import { apply } from './learn/apply.ts';
import { PANEL } from './panel/panel.ts';
import { SHELF } from './panel/shelf.ts';
import { NOTHING_LEARNT } from './pattern.ts';
import { suggest, take } from './suggest.ts';
import { type LearntWay, wayId } from './ways.ts';

const VALUES: Record<string, unknown> = {
  list: ['Blue bowl', 'Red bowl'],
  hours: { zone: 'Europe/Vienna', week: [[['09:00', '17:00']], [], [], [], [], [], []] },
  picture: 'f_answer0000000000',
  day: '2027-02-03',
  link: 'https://example.com/',
  song: 'https://example.com/song',
};

describe('ideas', () => {
  it('gives the same ideas for the same page, and others when asked for others', () => {
    const page = PAGES.bakery();
    const first = suggest(page, undefined, 4, { seed: 'a' });
    expect(suggest(page, undefined, 4, { seed: 'a' })).toEqual(first);
    const more = suggest(page, undefined, 4, { seed: 'a', shown: first.map((idea) => idea.id) });
    for (const idea of more) expect(first.map((one) => one.id)).not.toContain(idea.id);
  });

  it('speaks about this page and leaves no gap in a line', () => {
    for (const [name, make] of Object.entries(PAGES)) {
      for (const seed of ['1', '2', '3']) {
        for (const idea of suggest(make(), undefined, 4, { seed })) {
          expect(`${idea.says} ${idea.why} ${idea.done}`, `${name}: ${idea.id}`).not.toMatch(
            /[{}]/,
          );
          expect(idea.done.length).toBeLessThanOrEqual(80);
        }
      }
    }
  });

  it('every idea it shows can be carried out, on the page as it is', () => {
    for (const make of Object.values(PAGES)) {
      const page = make();
      for (let seed = 0; seed < 12; seed += 1) {
        for (const idea of suggest(page, undefined, 4, { seed: String(seed) })) {
          const value = idea.asks ? (VALUES[idea.asks.takes] ?? 'Three words here') : undefined;
          const taken = take(idea, page, value as never);
          expect(taken, idea.id).not.toBeNull();
          expect(() => apply(page, taken?.ops ?? [])).not.toThrow();
        }
      }
    }
  });

  it('never gives two of a kind in a row, nor an idea somebody never wants again', () => {
    const page = PAGES.bakery();
    for (let seed = 0; seed < 20; seed += 1) {
      const ideas = suggest(page, undefined, 4, { seed: String(seed) });
      ideas.slice(1).forEach((idea, i) => {
        expect(idea.verb).not.toBe(ideas[i]?.verb);
      });
    }
    const [idea] = suggest(page, undefined, 1, { seed: 'x' });
    if (!idea) throw new Error('no idea at all');
    const taste = { likes: {}, no: {}, told: [], never: [idea.id] };
    for (let seed = 0; seed < 20; seed += 1) {
      const again = suggest(page, taste, 4, { seed: String(seed) });
      expect(again.map((one) => one.pattern)).not.toContain(idea.pattern);
    }
  });

  it('gives nothing that was struck', () => {
    const page = PAGES.bakery();
    const learnt = { ...NOTHING_LEARNT, version: 1, struck: PATTERNS.map((one) => one.id) };
    expect(suggest(page, undefined, 4, { learnt })).toEqual([]);
  });

  it('an idea whose place is gone by the time it is tapped does nothing', () => {
    const page = PAGES.bakery();
    const ideas = ['a', 'b', 'c', 'd'].flatMap((seed) => suggest(page, undefined, 4, { seed }));
    const idea = ideas.find((one) => one.on.list);
    if (!idea) throw new Error('no idea about the list');
    expect(take(idea, page, 'x')).not.toBeNull();
    expect(take(idea, { ...page, lists: [] }, 'x')).toBeNull();
  });

  it('of every four at most one was learnt, however often it is to be offered', () => {
    const ways: LearntWay[] = [
      ['beside', 'map', 'words', 0, []],
      ['beside', 'picture', 'player', 0, ['music']],
      ['beside', 'link', 'object', 1, []],
      ['first', 'words', '', 0, []],
      ['band', 'picture', 'strip', 0, []],
      ['pour', 'dated', 'clock or counter', 0, []],
    ];
    const ids = ways.map(wayId);
    const dose = Object.fromEntries(ids.map((id) => [id, 3]));
    const learnt = { ...NOTHING_LEARNT, version: 1, ways, dose };
    const met = new Set<string>();
    for (const { page, today } of PANEL) {
      for (const seed of ['1', '2', '3']) {
        const eight = suggest(page, undefined, 8, { shelf: SHELF, today, seed, learnt });
        for (const four of [eight.slice(0, 4), eight.slice(4)]) {
          const theirs = four.filter((idea) => ids.includes(idea.pattern));
          expect(theirs.length).toBeLessThanOrEqual(1);
          for (const idea of theirs) met.add(idea.pattern);
        }
      }
    }
    expect(met.size).toBeGreaterThanOrEqual(4);
  });
});
