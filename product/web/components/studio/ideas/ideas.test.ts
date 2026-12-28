import {
  type ElementRecord,
  isOwn,
  newStops,
  ownRecords,
  type Page,
  type Records,
} from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { setTime, seven, toggleDay, twice } from '../hours.ts';
import { oneLetter, radioBench, threeElements } from '../try/pages.ts';
import { broughtBy, carryOut, type Idea, ideasOf, isSeen, meanwhile } from './ideas-of.ts';
import { FIRST, type Moment, QUIET, waitFor } from './timing.ts';

const at = (more: Partial<Moment>): Moment => ({
  now: 1_000_000,
  opened: 0,
  last: 0,
  later: 0,
  busy: false,
  ...more,
});

describe('when an idea may come by itself', () => {
  it('never in the first minute', () => {
    expect(waitFor(at({ now: 30_000, last: 0 }))).toBe(FIRST - 30_000);
    expect(waitFor(at({ now: FIRST, last: 0 }))).toBe(0);
  });
  it('only after ten quiet seconds', () => {
    const now = 500_000;
    expect(waitFor(at({ now, last: now - 4_000 }))).toBe(QUIET - 4_000);
    expect(waitFor(at({ now, last: now - QUIET }))).toBe(0);
  });
  it('never while a finger is on the page or something is open', () => {
    expect(waitFor(at({ busy: true }))).toBeNull();
  });
  it('stays silent after two times "Not now", until something was changed', () => {
    expect(waitFor(at({ later: 1 }))).toBe(0);
    expect(waitFor(at({ later: 2 }))).toBeNull();
    expect(waitFor(at({ later: 0 }))).toBe(0);
  });
});

const page = {
  v: 2,
  kind: 'business',
  name: 'Rail',
  line: '',
  open: true,
  facts: {},
  lists: [{ id: 'l_a', name: 'This week', items: [{ id: 'i_a', name: 'Red coat', price: '48' }] }],
  look: {
    ground: { sort: 'plain' },
    colours: ['#ffffff', '#ffffff', '#111111', '#aa0000', '#0000aa'],
    light: 'day',
    letters: { way: 'plain', set: 'plain' },
    hand: 'one',
    text: 'grotesk',
    tie: 'bare',
    dials: { night: 0, messy: 0, loud: 0, worn: 0 },
  },
  rooms: [],
  bands: [{ id: 'b_a', room: '', way: 'one' }],
  things: [
    { id: 't_a', band: 'b_a', is: 'own/title', ver: 1, fill: { text: 'Rail' }, look: {} },
    { id: 't_b', band: 'b_a', is: 'own/facts', ver: 1, fill: {}, look: {} },
  ],
} as unknown as Page;

describe('an idea on the page', () => {
  it('is drawn on a copy: the page itself stays as it was until somebody says yes', async () => {
    const before = JSON.stringify(page);
    const all = await ideasOf(page, []);
    expect(all.length).toBeGreaterThan(0);
    for (const idea of all) {
      const shown = await carryOut(idea, page, meanwhile(idea));
      if (!shown) {
        expect(idea.asks).toBeDefined();
        continue;
      }
      expect(shown.ops.length).toBeGreaterThan(0);
      expect(JSON.stringify(shown.page)).not.toBe(before);
    }
    expect(JSON.stringify(page)).toBe(before);
  });
  it('never comes again after "Never"', async () => {
    const [first] = await ideasOf(page, []);
    const others = await ideasOf(page, [first?.id ?? '']);
    expect(others.map((one) => one.id)).not.toContain(first?.id);
  });
  it('is gone with the page it was made for', async () => {
    const [about] = await ideasOf(page, [], { about: 'l_a' });
    if (!about) throw new Error('No idea about the list');
    expect(await carryOut(about, page, meanwhile(about))).not.toBeNull();
    expect(await carryOut(about, { ...page, lists: [] }, meanwhile(about))).toBeNull();
  });
});

/** Every idea there is for a page, one after the other, as somebody meets them who always says "Not now". */
async function everyIdea(page: Page): Promise<Idea[]> {
  const all: Idea[] = [];
  for (;;) {
    const shown = all.map((one) => one.id);
    const next = (await ideasOf(page, [], { shown })).filter((one) => !shown.includes(one.id));
    if (next.length === 0) return all;
    all.push(...next);
  }
}

describe('every idea for a page', () => {
  const own: Readonly<Record<string, ElementRecord>> = ownRecords;
  const records: Records = { get: (is, ver) => (isOwn(is) ? own[is] : shelf.get(is, ver)) };
  const allowed = { by: { who: 'hand' }, files: { has: () => true } } as const;

  it.each(Object.entries({ radioBench, oneLetter, threeElements }))(
    'can stand on it, by the rules the server keeps: %s',
    async (_, page) => {
      for (const idea of await everyIdea(page)) {
        const shown = await carryOut(idea, page, meanwhile(idea));
        if (!shown) expect(idea.asks, idea.says).toBeDefined();
        else expect(newStops(page, shown.page, records, allowed), idea.says).toEqual([]);
      }
    },
  );
  it('may bring something from the library, filled with the list it is about', async () => {
    const ideas = await everyIdea(radioBench);
    const all = await Promise.all(ideas.map((idea) => carryOut(idea, radioBench)));
    const brought = all.flatMap((shown) => (shown ? broughtBy(radioBench, shown.page) : []));
    expect(brought.length).toBeGreaterThan(3);
    const lists = radioBench.lists.map(({ id }) => `lists/${id}`);
    expect(brought.some(({ fill }) => lists.some((at) => JSON.stringify(fill).includes(at)))).toBe(
      true,
    );
    // Nothing is poured into it that the idea doesn't speak of; the page's name may stand on it.
    const map = brought.find(({ is }) => is === 'small/the-map-i-draw');
    expect(map?.fill).toEqual({ words: { hereLine: { $from: 'name' } } });
  });
});

describe('the picture of an idea', () => {
  const see = (is: string, fill: object) =>
    isSeen(page, { id: 't_c', band: 'b_a', is, ver: 1, fill, look: {} } as Page['things'][number]);
  it('is only drawn when there is something to see', () => {
    expect(see('own/title', { text: 'Rail' })).toBe(true);
    expect(see('own/list', { items: { $from: 'lists/l_a' } })).toBe(true);
    for (const fill of [{}, { text: '' }, { text: '…' }])
      expect(see('own/words', fill)).toBe(false);
    expect(see('own/met', {})).toBe(false);
    expect(see('own/facts', {})).toBe(false);
  });
});

describe('a week of opening hours', () => {
  it('opens a day with the hours of the day before it', () => {
    let week = toggleDay([], 1);
    expect(week[1]).toEqual([['10:00', '18:00']]);
    week = setTime(week, 1, 0, 1, '20:30');
    week = toggleDay(week, 3);
    expect(week[3]).toEqual([['10:00', '20:30']]);
    expect(toggleDay(week, 1)[1]).toEqual([]);
    expect(week).toHaveLength(7);
  });
  it('has a break in the middle of a day, and only one', () => {
    const once = toggleDay([], 0);
    const both = twice(setTime(once, 0, 0, 1, '13:30'), 0);
    expect(both[0]).toEqual([
      ['10:00', '13:30'],
      ['14:30', '18:30'],
    ]);
    expect(twice(both, 0)[0]).toEqual([['10:00', '13:30']]);
    // Never past midnight.
    expect(twice(setTime(once, 0, 0, 1, '22:15'), 0)[0]?.[1]).toEqual(['23:15', '23:15']);
  });
  it('takes only real times', () => {
    const week = toggleDay([], 0);
    for (const wrong of ['', '25:00', '9:00', '10:60', 'noon'])
      expect(setTime(week, 0, 0, 0, wrong)).toBe(week);
    expect(seven(undefined)).toEqual([[], [], [], [], [], [], []]);
  });
});
