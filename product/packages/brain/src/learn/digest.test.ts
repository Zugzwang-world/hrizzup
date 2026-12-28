import type { Page } from '@hrizzup/page';
import { apply, pageSchema, shown } from '@hrizzup/page';
import { random, randomOp, randomPage } from '@hrizzup/page/testing';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { AI, type Carry, Diary, HAND, IDEA } from '../fixtures/diary.ts';
import type { Op, PageLike } from '../page.ts';
import { DAYS, Maker } from '../panel/panel.ts';
import { SHELF } from '../panel/shelf.ts';
import { type Digest, digest } from './digest.ts';
import { DIGEST_KEYS, DIGEST_WORDS } from './words.ts';

const carry = apply as unknown as Carry;
const asShown = (page: PageLike, hide: string[] = []): PageLike =>
  shown(page as unknown as Page, { show: [], hide, news: 'show' }, shelf) as unknown as PageLike;

/** A page with a title, words and a picture in one part, a map beside nothing, and two lists. */
function start(): {
  diary: Diary<PageLike>;
  id: (i: number) => string;
  band: (i: number) => string;
} {
  const make = new Maker('dia', { kind: 'person', name: 'Ina', facts: { loves: ['bread'] } });
  const nights = make.list('Nights', [
    ['The cellar', { when: '2027-02-01' }],
    ['The boat', { when: '2027-03-01', price: '4' }],
  ]);
  make.band(
    {},
    ['own/title', { text: 'Ina bakes bread' }],
    ['own/words', { text: 'Bread, mostly.' }],
    ['own/picture', { picture: make.photo() }],
  );
  make.band({ way: 'side' }, ['own/list', nights]);
  const { page } = make;
  return {
    diary: new Diary({ v: 2, open: true, ...page } as PageLike, carry),
    id: (i) => page.things[i]?.id ?? '',
    band: (i) => page.bands[i]?.id ?? '',
  };
}

const told = ({ page, steps }: Diary<PageLike>, more: { mine?: number; only?: string[] } = {}) =>
  digest(asShown(page), { whole: page, off: [], steps, mine: 0, shelf: SHELF, ...more });
const by = (one: Digest) =>
  one.things.map(({ in: put, next }) => (next ? `${put} ${next}` : `${put}`));

const add = (id: string, is: string, band: string, after: string | null | undefined): Op => ({
  do: 'add',
  in: 'things',
  one: { id, band, is, ver: 1, fill: { text: 'New' }, look: {} },
  ...(after === undefined ? {} : { after }),
});

describe('who did what', () => {
  it('a page chosen or copied is nobody’s: only what happens to it afterwards is somebody’s', () => {
    const { diary, id, band } = start();
    expect(by(told(diary))).toEqual(['other', 'other other', 'other other', 'other']);
    diary.do(HAND, [add('t_new00001', 'own/words', band(0), id(1))]);
    // The new one is a neighbour of what stands before it, and what stands after it one of its own.
    expect(by(told(diary))).toEqual(['other', 'other other', 'hand hand', 'other hand', 'other']);
    const { own, opens } = told(diary);
    expect([own, opens]).toEqual([1, 'other']);
  });

  it('our idea is an idea and an AI’s step is nobody’s, whoever pressed the button', () => {
    const { diary, id, band } = start();
    diary.do(IDEA, [add('t_new00001', 'own/words', band(0), id(2))]);
    diary.do(AI, [add('t_new00002', 'own/words', band(0), 't_new00001')]);
    diary.do({ who: 'code', name: 'something else' }, [
      { do: 'set', at: `bands/${band(1)}/way`, to: 'strip' },
    ]);
    expect(by(told(diary)).slice(3)).toEqual(['idea idea', 'other other', 'other']);
    expect(told(diary).own).toBe(0);
    // Moved by hand it is where somebody wants it; its part of the page is still ours.
    diary.do(HAND, [{ do: 'move', in: 'things', id: 't_new00001', after: id(0) }]);
    expect(by(told(diary))[1]).toBe('idea hand');
  });

  it('a step taken back never happened, and one brought back did', () => {
    const { diary, id, band } = start();
    const before = told(diary);
    const n = diary.do(HAND, [
      add('t_new00001', 'own/words', band(0), id(0)),
      { do: 'set', at: `bands/${band(1)}/way`, to: 'full' },
    ]);
    const done = told(diary);
    expect(done).not.toEqual(before);
    const undo = diary.undo(n);
    expect({ ...told(diary), minutes: 0 }).toEqual({ ...before, minutes: 0 });
    diary.undo(undo);
    expect({ ...told(diary), minutes: 0 }).toEqual({ ...done, minutes: 0 });
  });

  it('an earlier version brought back whole makes nothing of it by hand', () => {
    const { diary, id, band } = start();
    const { things, bands } = diary.page as unknown as Record<string, never>;
    diary.do(HAND, [add('t_new00001', 'own/words', band(0), id(0))]);
    const n = diary.do(HAND, [{ do: 'drop', in: 'things', id: id(2) }]);
    diary.do(HAND, [
      { do: 'set', at: 'bands', to: bands ?? [] },
      { do: 'set', at: 'things', to: things ?? [] },
    ]);
    expect(n).toBeGreaterThan(0);
    expect(JSON.stringify(told(diary).things)).not.toContain('hand');
  });

  it('what stood before the page changed hands was somebody else’s', () => {
    const { diary, id, band } = start();
    diary.do(HAND, [add('t_new00001', 'own/words', band(0), id(0))]);
    const mine = diary.steps.length + 1;
    expect(JSON.stringify(told(diary, { mine }))).not.toContain('hand');
    expect(told(diary, { mine })).toMatchObject({ own: 0, minutes: 0 });
    diary.do(HAND, [{ do: 'set', at: `things/${id(1)}/band`, to: band(1) }]);
    diary.do(HAND, [{ do: 'set', at: 'facts/loves', to: ['bread', 'boats'] }]);
    const now = told(diary, { mine });
    expect(now.things.filter((thing) => thing.in === 'hand')).toHaveLength(1);
    // What somebody loves stands on no page, so it is no part of what they did to this one.
    expect(now).toMatchObject({ own: 1, minutes: 1 });
  });

  it('a list says what it is, who poured it, and what held it before', () => {
    const { diary, id } = start();
    expect(told(diary).things[3]).toEqual({
      is: 'list',
      band: 1,
      far: 0,
      in: 'other',
      list: 'dated',
      pour: 'other',
    });
    const before = diary.page.things[3]?.fill ?? {};
    const board = SHELF.get('small/departures');
    const how = board?.recipes?.find(({ takes }) => takes === 'list');
    if (!board || !how) throw new Error('no board that takes a list');
    const fill = { [how.to]: { $from: `lists/${diary.page.lists[0]?.id}`, as: how.as } };
    diary.do(HAND, [
      { do: 'set', at: `things/${id(3)}/is`, to: board.key },
      { do: 'set', at: `things/${id(3)}/fill`, to: fill },
    ]);
    expect(told(diary).things[3]).toMatchObject({
      is: 'machine or screen',
      list: 'dated',
      pour: 'hand',
      was: 'list',
      swap: 'hand',
    });
    // Back to a list again by our idea: the last change is the one that counts.
    diary.do(IDEA, [
      { do: 'set', at: `things/${id(3)}/is`, to: 'own/list' },
      { do: 'set', at: `things/${id(3)}/fill`, to: before },
    ]);
    expect(told(diary).things[3]).toMatchObject({
      is: 'list',
      was: 'machine or screen',
      swap: 'idea',
    });
  });
});

describe('what stays outside', () => {
  it('what the main link hides is in no digest, not even as a trace', () => {
    const { diary, id, band } = start();
    diary.do(HAND, [add('t_new00001', 'own/ink', band(1), id(3))]);
    const { page, steps } = diary;
    const items = page.lists.flatMap((list) => list.items.map((item) => `${list.id}/${item.id}`));
    const tell = (hide: string[]) =>
      digest(asShown(page, hide), { whole: page, off: hide, steps, mine: 0, shelf: SHELF });
    expect(tell(['t_new00001']).things.map((thing) => thing.is)).not.toContain('object');
    expect(tell([band(1)]).bands).toEqual(['one']);
    // Without its first line the list has a price on every line; its days still come first.
    expect(tell([items[0] ?? '']).things[3]?.list).toBe('dated');
    expect(tell(items).things[3]).not.toHaveProperty('list');
    // What somebody loves is only theirs: the words that are shown say what the page is about.
    expect(tell([]).life[0]).toBe('food and drink');
    expect(tell([id(0), id(1)]).life).not.toContain('food and drink');
  });

  it('a remix speaks for its own things only', () => {
    const { diary, id, band } = start();
    diary.do(HAND, [add('t_new00001', 'own/words', band(0), id(0))]);
    const only = [id(0), id(1), id(2)];
    const one = told(diary, { only });
    expect(one.things.map((thing) => thing.is)).toEqual(['sign or title', 'words', 'picture']);
    expect(one.opens).toBe('other');
    // What stood between the first two stayed behind, so nobody made them neighbours.
    expect(one.things[1]).not.toHaveProperty('next');
    expect(one.things[2]).toHaveProperty('next');
  });
});

describe('any page at all', () => {
  const wordsIn = (what: unknown): (string | number)[] =>
    what && typeof what === 'object'
      ? Object.values(what).flatMap(wordsIn)
      : [what as string | number];
  const keysIn = (what: unknown): string[] =>
    what && typeof what === 'object'
      ? Object.entries(what).flatMap(([key, one]) => [
          ...(Array.isArray(what) ? [] : [key]),
          ...keysIn(one),
        ])
      : [];

  // Two hundred of them, in five groups, so that none nears the time a test may take on a busy machine.
  it.each([0, 40, 80, 120, 160])(
    'strange pages, changed at random, give fixed words and small numbers, from number %i on',
    (from) => {
      let changes = 0;
      for (let seed = from; seed < from + 40; seed += 1) {
        const r = random(seed);
        const first = randomPage(r);
        const diary = new Diary(first as unknown as PageLike, carry);
        const who = [HAND, IDEA, AI];
        for (let i = 0; i < 12; i += 1) {
          const op = randomOp(r, diary.page as unknown as Page);
          // The builder keeps no page that isn't one.
          const { page } = apply(diary.page as unknown as Page, [op]);
          if (!pageSchema.safeParse(page).success) continue;
          changes += 1;
          diary.do(r.one(who), [op as Op]);
          if (i % 4 === 3) diary.undo(r.whole(2, diary.steps.length));
        }
        const { page, steps } = diary;
        const one = digest(asShown(page), {
          whole: page,
          off: [],
          steps,
          mine: r.whole(0, 5),
          shelf: SHELF,
        });
        for (const word of wordsIn(one)) {
          if (typeof word === 'string') expect(DIGEST_WORDS).toContain(word);
          else expect(Number.isInteger(word) && word >= 0 && word <= 999, String(word)).toBe(true);
        }
        for (const key of keysIn(one)) expect(DIGEST_KEYS).toContain(key);
        expect(one.bands.length).toBeGreaterThan(Math.max(-1, ...one.things.map((t) => t.band)));
        for (const lies of one.bands.keys())
          expect(one.things.some((thing) => thing.band === lies)).toBe(true);
      }
      expect(changes).toBeGreaterThan(100);
    },
  );

  it('a page with nothing on it, and one with more than we count', () => {
    const empty = new Maker('non', { kind: 'person', name: 'Nobody' }).page;
    const none = digest(empty, { whole: empty, off: [], steps: [], mine: 0, shelf: SHELF });
    expect(none).toMatchObject({ bands: [], things: [], opens: 'other', own: 0, minutes: 0 });
    const make = new Maker('big', {
      kind: 'person',
      name: 'Everything',
      facts: { hours: DAYS(null, null, null, null, null, null, null) },
    });
    const words = { text: 'x' };
    for (let i = 0; i < 60; i += 1)
      make.band({}, ['own/words', words], ['own/words', words], ['own/words', words]);
    const { page } = make;
    const big = digest(page, { whole: page, off: [], steps: [], mine: 0, shelf: SHELF });
    expect([big.bands.length, big.things.length]).toEqual([40, 120]);
  });
});
