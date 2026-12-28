import { describe, expect, it } from 'vitest';
import { apart, stepsApart } from './card.ts';
import { apply } from './fixtures/apply.ts';
import { PAGES } from './fixtures/pages.ts';
import { SHELF } from './fixtures/shelf.ts';
import {
  brief,
  CARDS,
  concepts,
  fits,
  goesOf,
  measure,
  near,
  order,
  PATTERNS,
  pick,
  see,
  sort,
  tasteOf,
} from './index.ts';

describe('the library', () => {
  it('has a card for every element, each saying what it does and what it lives among', () => {
    expect(CARDS.size).toBeGreaterThanOrEqual(104);
    for (const card of CARDS.values()) {
      expect(card.job.length, card.id).toBeGreaterThan(0);
      expect(card.goes.length, card.id).toBeGreaterThan(0);
      expect(card.mood.length, card.id).toBeGreaterThan(0);
    }
  });
});

describe('picking for a first page', () => {
  it('leans to the life somebody told us about, and not every time to the same things', () => {
    const answers = { kind: 'person', name: 'A', loves: ['vinyl', 'synths'] } as const;
    const a = pick(answers, SHELF, { n: 5, seed: '1' });
    const b = pick(answers, SHELF, { n: 5, seed: '2' });
    expect(a).toHaveLength(5);
    const music = [...a, ...b].filter((one) => one.card.goes.includes('music')).length;
    expect(music).toBeGreaterThanOrEqual(4);
    expect(a.map((one) => one.is)).not.toEqual(b.map((one) => one.is));
    for (const one of a) expect(CARDS.get(one.is)?.waits).toBeUndefined();
  });

  it('keeps a piece with bread of its own for somebody with bread, or with pictures', () => {
    const all = (more: object) =>
      pick({ kind: 'business', name: 'Bruno', ...more }, SHELF, { n: 99 }).map(({ is }) => is);
    expect(all({ loves: ['bicycles'] })).not.toContain('small/eleven-left');
    expect(all({ for: ['fresh bread'] })).toContain('small/eleven-left');
    const four = ['f_1', 'f_2', 'f_3', 'f_4'];
    const own = all({ loves: ['bicycles'], files: four });
    expect(own.length).toBeGreaterThan(all({ loves: ['bicycles'] }).length);
  });

  it('knows everyday words', () => {
    expect(goesOf(['Sourdough and chess'])).toEqual(
      expect.arrayContaining(['food and drink', 'games']),
    );
    expect(goesOf(['zxqv'])).toEqual([]);
  });
});

describe('what it says about a page', () => {
  it('names what is broken and what is not shown, and nothing else', () => {
    const page = PAGES.bakery();
    const said = fits(page, { kind: 'business', name: 'x', loves: ['bread'] });
    expect(said.broken).toEqual([]);
    expect(said.fits).toContain('food and drink');
    expect(said.missing).toContain('Today’s bread');
    const [first] = page.things;
    if (first) first.fill = { words: '' };
    expect(fits(page).broken).toEqual([{ code: 'empty', id: first?.id, says: expect.any(String) }]);
    expect(Object.keys(said).sort()).toEqual(['broken', 'fits', 'missing']);
  });

  it('tells a person’s own AI what it needs, with ideas as sparks', () => {
    const text = brief(PAGES.dj(), undefined, { shelf: SHELF });
    expect(text).toContain('Next nights');
    expect(text.length).toBeLessThan(2500);
  });

  it('shows the owner every line it believes, and forgets the ones crossed out', () => {
    const page = PAGES.widower();
    const line = 'You love chess.';
    expect(tasteOf(page).told.map((one) => one.line)).toContain(line);
    expect(tasteOf(page, { no: [line] }).told.map((one) => one.line)).not.toContain(line);
  });
});

describe('four concepts', () => {
  it('are four different ideas, each ready to be put on the page', () => {
    const page = PAGES.choir();
    const list = page.things.find((one) => one.is === 'own/list');
    if (!list) throw new Error('no list');
    for (let seed = 0; seed < 10; seed += 1) {
      const four = concepts(list.id, page, { shelf: SHELF, seed: String(seed) });
      expect(four).toHaveLength(4);
      expect(new Set(four.map((one) => one.kind)).size).toBeGreaterThanOrEqual(3);
      for (const one of four) expect(() => apply(page, one.ops), one.id).not.toThrow();
      const again = concepts(list.id, page, {
        shelf: SHELF,
        seed: String(seed),
        shown: four.map((one) => one.id),
      });
      for (const one of again) expect(four.map((x) => x.id)).not.toContain(one.id);
    }
  });
});

describe('order', () => {
  const all = [...CARDS.values()];
  it('without a page, shows how wide the shelf is first', () => {
    const [a, b, c] = order(all);
    if (!a || !b || !c) throw new Error('nothing');
    expect(apart(a, b)).toBeGreaterThan(0.5);
    expect(order(all)).toHaveLength(all.length);
    expect(new Set(order(all).map((one) => one.id)).size).toBe(all.length);
  });
  it('with a page, puts what goes with it first', () => {
    const life = see(PAGES.dj()).card;
    for (const card of order(all, PAGES.dj()).slice(0, 10)) {
      expect(stepsApart(card, life), card.id).toBeLessThanOrEqual(1);
    }
  });
  it('knows what goes well with a thing, never the thing itself', () => {
    const card = all[0];
    if (!card) throw new Error('nothing');
    expect(near(card, all).map((one) => one.id)).not.toContain(card.id);
  });
});

describe('sorting something new', () => {
  it('keeps what the parent was for and measures how it looks now', () => {
    const wide = 32;
    const data = new Uint8ClampedArray(wide * wide * 4);
    for (let i = 0; i < wide * wide; i += 1) data.set([20, 20, 60, 255], i * 4);
    const parent = [...CARDS.values()].find((card) => card.job.includes('my music'));
    if (!parent) throw new Error('no music');
    const card = sort(
      { id: 'remix/1', is: parent.id },
      { parent, still: { wide, tall: wide, data } },
    );
    expect(card.job).toEqual(parent.job);
    expect(card.dark).toBeGreaterThan(80);
    expect(card.from).toBe(parent.id);
    expect(measure({ wide, tall: wide, data }).warm).toBeLessThan(50);
  });
});

describe('the book of moves', () => {
  it('says where everything comes from, once, in plain words', () => {
    expect(new Set(PATTERNS.map((one) => one.id)).size).toBe(PATTERNS.length);
    for (const one of PATTERNS) {
      expect(one.rests.length, one.id).toBeGreaterThan(0);
      expect(one.says.length, one.id).toBeLessThanOrEqual(110);
      expect(`${one.says} ${one.why}`, one.id).not.toMatch(
        /popular|trending|everyone|best|stunning|unleash|elevate|seamless|!|prompt|template|widget/i,
      );
    }
  });
});
