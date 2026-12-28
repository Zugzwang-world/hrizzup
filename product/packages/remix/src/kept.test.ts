import {
  apply,
  fit as check,
  type FileFacts,
  factsShown,
  isEmpty,
  newStops,
  type Page,
  recordOf,
  resolve,
  same,
} from '@hrizzup/page';
import { shelf as elements } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { bakery, shelf as made, musician } from './fixtures/pages.ts';
import { four } from './four.ts';
import { mix, takers } from './mix.ts';
import type { Json } from './page.ts';
import { parts } from './take.ts';

/** What is somebody's own is never lost, whatever it is laid on or turned into. Counted here from the page as it is written. */

const shelf = {
  get: (key: string, version?: number) => made.get(key) ?? elements.get(key, version),
  cards: elements.cards,
};
const id = (n: string) => `f_${n.padEnd(16, '0')}`;
const picture = (name: string): FileFacts => ({ id: name, sort: 'picture', bytes: 1, url: '' });
const files = Object.fromEntries(
  [
    ...[...JSON.stringify([bakery, musician]).matchAll(/f_[A-Za-z0-9]{16}/g)].map(([one]) => one),
    ...['newphoto', 'wall', 'under', 'part', 'leads'].map(id),
  ].map((one) => [one, picture(one)]),
);
files[id('song')] = { ...picture(id('song')), sort: 'sound' };

const known = new Set(Object.keys(files));

const first = bakery.bands[0]?.id as string;
/** A page where everything a person can put somewhere is put somewhere. */
const rich: Page = {
  ...bakery,
  facts: {
    ...bakery.facts,
    links: ['shop', 'letters', 'map'].map((name) => ({
      ...{ id: `k_${name}`, to: `https://${name}.example/a` },
      says: `Where to find the ${name} we wrote about last winter`,
    })),
  },
  lists: [
    ...bakery.lists,
    {
      ...{ id: 'l_twenty', name: 'Everything we bake' },
      items: Array.from({ length: 20 }, (_, n) => ({
        ...{ id: `i_n${n}`, name: `Loaf number ${n + 1}`, price: `${n + 3}.50` },
      })),
    },
  ],
  look: { ...bakery.look, ground: { sort: 'photo', file: id('under') } },
  bands: bakery.bands.map((band, n) =>
    n === 1 ? { ...band, ground: { sort: 'photo' as const, file: id('part') } } : band,
  ),
  things: [
    ...bakery.things,
    {
      ...{ id: 't_typed000', band: first, is: 'own/list', ver: 1, look: null },
      fill: {
        title: 'Left today',
        items: [
          { id: 'i_1', name: 'Rye', note: 'The dark one.', price: '4.20', count: 731 },
          { id: 'i_2', name: 'Oat', price: '3.90', off: true },
        ],
      },
    },
    {
      ...{ id: 't_photo111', band: first, is: 'own/picture', ver: 1, look: null },
      fill: { picture: id('wall'), alt: 'Two hands in flour', says: 'Mia, at four' },
      back: { words: 'Taken by my brother' },
    },
    {
      ...{ id: 't_dish0000', band: first, is: 'small/order-by-number', ver: 1, look: {} },
      fill: {
        dishes: [
          { id: 'i_s', name: 'Soup of the day', price: '3.20', state: 'sold out' },
          { id: 'i_t', name: 'Tart', price: '4.40' },
        ],
      },
    },
    {
      ...{ id: 't_leads000', band: first, is: 'own/picture', ver: 1, look: null },
      fill: { picture: id('leads') },
      does: { open: 'https://shop.example/x' },
    },
    {
      ...{ id: 't_names000', band: first, is: 'own/links', ver: 1, look: null },
      fill: { links: { $from: 'facts/links' } },
    },
    {
      ...{ id: 't_twenty00', band: first, is: 'own/list', ver: 1, look: null },
      fill: { items: { $from: 'lists/l_twenty', as: 'own' } },
    },
    {
      ...{ id: 't_door0000', band: first, is: 'own/words', ver: 1, look: null },
      fill: { text: 'Ask for Mia at the back door' },
    },
    {
      ...{ id: 't_bread000', band: first, is: 'own/words', ver: 1, look: null },
      fill: { text: '🍞'.repeat(30) },
    },
  ],
};

type Field = { kind: string; of?: Field; fields?: Record<string, Field>; default?: Json };
/** What an element's maker gave its entries, so that nobody said it. */
const given = (record: { recipes?: readonly object[] } | undefined, name: string, value: Json) =>
  (record?.recipes ?? []).some((one) => {
    const { set, vary } = one as { set?: Record<string, Json>; vary?: Record<string, Json[]> };
    return set?.[name] === value || !!vary?.[name]?.includes(value);
  });
/** What only says how an entry looks. */
const LOOKS = /^(shape|cloth|colour|hand|pen|by|look|motif|pic|sheet|house|hat|boots)$/;

/**
 * Everything of theirs a visitor meets, read from what each thing is really filled with when it is drawn: of a list only the entries
 * its element gets, and of each only what it gets of it. Written apart from the code it checks.
 */
function held(page: Page): string[] {
  const out: string[] = [];
  const files = (value: unknown) => {
    for (const [one] of JSON.stringify(value ?? null).matchAll(/f_[A-Za-z0-9]{16}/g)) out.push(one);
  };
  files(page.look.ground);
  const bands = page.bands.filter((one) => !one.hidden);
  for (const band of bands) {
    files(band.ground);
    if (band.title) out.push(band.title);
  }
  for (const thing of page.things) {
    if (thing.hidden || !bands.some((one) => one.id === thing.band)) continue;
    if (isEmpty(page, thing, shelf as never)) continue;
    const record = recordOf(thing, shelf as never);
    if (thing.is === 'own/facts')
      out.push(
        ...factsShown(thing)
          .filter((one) => page.facts[one])
          .map((one) => `shows ${one}`),
      );
    if (thing.is === 'own/met') out.push('shows people');
    if (thing.does?.open) out.push(`leads ${thing.does.open}`);
    files(thing.look);
    files(thing.back?.picture);
    if (thing.back?.words) out.push(thing.back.words);
    const typed = (value: Json, field: Field | undefined, name: string): void => {
      if (value === null || value === undefined || value === '') return;
      if (Array.isArray(value)) {
        for (const one of value) typed(one, field?.of, name);
        return;
      }
      if (typeof value === 'object') {
        const from = (value as { $from?: string }).$from;
        if (from === undefined) {
          for (const [key, one] of Object.entries(value))
            if (key !== 'id') typed(one as Json, field?.fields?.[key], key);
          return;
        }
        const list = page.lists.find((one) => `lists/${one.id}` === from);
        if (!list) {
          const [root, key] = from.split('/');
          if (from === 'facts/links')
            for (const one of page.facts.links ?? []) out.push(one.to, one.says);
          else if (root === 'name' || root === 'line') out.push(page[root]);
          else if (from === 'facts/song') out.push(page.facts.song?.title ?? '');
          else if (key && typeof page.facts[key as 'phone'] === 'string')
            out.push(page.facts[key as 'phone'] as string);
          return;
        }
        // what it is drawn with
        const seen = JSON.stringify(resolve(page, thing, record))
          .toLowerCase()
          .split('"id":');
        for (const item of list.items) {
          const mine = seen.filter((one) => one.startsWith(`"${item.id}"`)).join(' ');
          const knows = thing.is === 'own/list' || JSON.stringify(record?.fill).includes('"off"');
          for (const [key, one] of Object.entries(item)) {
            const shows = key === 'off' ? knows && mine : mine.includes(String(one).toLowerCase());
            if (key !== 'id' && shows) out.push(`${item.id} ${key}`);
          }
        }
        return;
      }
      if (field?.default === value || given(record, name, value)) return;
      if (typeof value === 'boolean') {
        if (value) out.push(name);
      } else if (name === 'alt') out.push(`${UNREAD}${value}`);
      else if (field?.kind !== 'choice' || !LOOKS.test(name)) out.push(String(value));
    };
    typed(thing.fill, { kind: 'group', fields: record?.fill as never }, '');
  }
  return out;
}
/** What a photo shows, for people who can't see it: it may stay behind, but then that has to be said. */
const UNREAD = 'read out: ';
function kept(was: Page, is: Page, one: { unread?: true }, told: string) {
  const lost = gone(was, is);
  expect(
    lost.filter((it) => !it.startsWith(UNREAD)),
    told,
  ).toEqual([]);
  if (lost.length) expect(one.unread, told).toBe(true);
}
function gone(was: Page, is: Page): string[] {
  const [before, after] = [held(was), held(is)];
  // a list's own entries may also have been written in one by one
  const values = (one: string) => {
    const [item, key] = one.split(' ');
    const found = was.lists.flatMap((list) => list.items).find(({ id }) => id === item);
    return found && key ? String(key === 'off' ? 'off' : found[key as 'name']) : one;
  };
  const all = after.map((one) => values(one).replace(/\s+/g, ' '));
  return before
    .filter((one) => !after.includes(one))
    .flatMap((one) => values(one).split(/\n+|(?<=[.!?…])\s+/))
    .filter((one) => !all.some((text) => text.includes(one.trim())));
}
const covered = (page: Page) =>
  check(page, shelf as never, { files: known }).filter((one) => one.code === 'covered').length;
const stated = (page: Page) => [page.name, page.line, page.facts, page.lists];

describe('nothing of theirs gets lost', () => {
  it.each(['page', ...rich.bands.map((one) => one.id), ...rich.things.map((one) => one.id)])(
    'in any concept for %s',
    (what) => {
      const all = four(rich, shelf, what, { files, n: 200, seed: 'all' });
      expect(all.length).toBeGreaterThan(3);
      for (const one of all) {
        const after = apply(rich, one.ops).page;
        kept(rich, after, one, one.id);
        expect(same(stated(after), stated(rich)), one.id).toBe(true);
        expect(newStops(rich, after, shelf as never, { files: known }), one.id).toEqual([]);
        expect(covered(after), one.id).toBeLessThanOrEqual(covered(rich));
      }
    },
  );

  const held_ = [id('newphoto'), id('song'), rich.lists[0]?.id as string, 'name', 'line'];
  it.each(rich.things.map((one) => one.id))('when something is laid on %s', (to) => {
    const all = [
      ...held_,
      ...rich.things.map((one) => one.id),
      ...elements.cards.map((c) => c.key),
    ];
    for (const what of all) {
      for (const one of mix(rich, shelf, what, to, { files, seed: 'all' })) {
        const after = apply(rich, one.ops).page;
        const name = `${what} ${one.label}`;
        const makesRoom = /^(In its place|Behind it|Under the whole page|As its \w+)$/;
        if (!makesRoom.test(one.label)) kept(rich, after, one, name);
        expect(same(stated(after), stated(rich)), name).toBe(true);
        expect(newStops(rich, after, shelf as never, { files: known }), name).toEqual([]);
        expect(covered(after), name).toBeLessThanOrEqual(covered(rich));
      }
    }
  });

  it('an album that is full takes no more, instead of dropping its oldest photo', () => {
    const pictures = Array.from({ length: 60 }, (_, n) => ({
      id: `i_${n}`,
      picture: id(`album${n}x`),
      says: `Number ${n}`,
    }));
    const page: Page = {
      ...bakery,
      things: [
        ...bakery.things,
        {
          id: 't_album000',
          band: first,
          is: 'own/pictures',
          ver: 1,
          look: null,
          fill: { pictures },
        },
      ],
    };
    const ways = mix(page, shelf, id('newphoto'), 't_album000', { files }).map((one) => one.label);
    expect(ways).not.toContain('In it');
    expect(ways).toContain('Beside it');
  });

  it('a photo somebody put aside stays aside', () => {
    const aside = { ...rich, things: rich.things.map((one) => ({ ...one })) };
    const hidden = aside.things.map((one) =>
      /"f_/.test(JSON.stringify(one.fill)) ? { ...one, hidden: true as const } : one,
    );
    const page: Page = { ...rich, look: bakery.look, bands: bakery.bands, things: hidden };
    const kept = new Set(page.lists.flatMap((one) => one.items.map((item) => item.picture)));
    for (const one of four(page, shelf, 't_door0000', { files, n: 200 }))
      for (const [file] of JSON.stringify(one.ops).matchAll(/f_[A-Za-z0-9]{16}/g))
        expect(kept).toContain(file);
  });

  it('sets nothing in capitals for good', () => {
    for (const one of four(rich, shelf, 't_door0000', { files, n: 200 }))
      expect(JSON.stringify(apply(rich, one.ops).page)).toContain('Ask for Mia at the back door');
  });
});

describe('nothing hides behind something else', () => {
  const list = (items: object[]): Page => ({
    ...bakery,
    lists: [{ id: 'l_one', name: 'Things', items: items as never }],
    things: [
      {
        ...{ id: 't_one00000', band: first, is: 'own/list', ver: 1, look: null },
        fill: { items: { $from: 'lists/l_one', as: 'own' } },
      },
    ],
  });
  const three = (one: object) =>
    [1, 2, 3].map((n) => ({ id: `i_${n}`, name: `Thing ${n}`, ...one }));
  /** The entries an element was given, each without what its maker put there. */
  const entries = (page: Page) => {
    const thing = page.things.find((one) => one.id === 't_one00000') as Page['things'][number];
    return JSON.stringify(resolve(page, thing, recordOf(thing, shelf as never)));
  };
  it.each([
    ['a day', list(three({ when: '3 January' })), /3 january/i],
    ['a count', list(three({ name: 'Box of 6', count: 6 })), /:6[,}]|"6"/],
    ['a price', list(three({ note: 'Comes in 5 sizes', price: '5' })), /:5[,}]|"5"/],
  ])('%s that is gone', (_, page, shows) => {
    const all = [
      ...four(page, shelf, 't_one00000', { n: 200, seed: 'all' }),
      ...elements.cards.flatMap((card) =>
        mix(page, shelf, card.key, 't_one00000').filter((one) => one.label === 'It becomes this'),
      ),
    ];
    let met = 0;
    for (const one of all) {
      const after = apply(page, one.ops).page;
      const now = after.things.find(({ id: name }) => name === 't_one00000');
      if (!now || now.is.startsWith('own/')) continue;
      met++;
      expect(entries(after), now.is).toMatch(shows);
    }
    expect(met).toBeGreaterThan(2);
  });
  it('a sold-out mark behind a word like it', () => {
    const typed: Page = {
      ...list([]),
      things: [
        {
          ...{ id: 't_one00000', band: first, is: 'own/list', ver: 1, look: null },
          fill: {
            items: [
              { id: 'i_1', name: 'Rye', note: 'Two euros off on Mondays', off: true },
              { id: 'i_2', name: 'Oat' },
            ],
          },
        },
      ],
    };
    for (const one of four(typed, shelf, 't_one00000', { n: 200, seed: 'all' }))
      expect(JSON.stringify(apply(typed, one.ops).page.things), one.id).toContain('"off":true');
  });
  it('and is found at once in a very long text', () => {
    const verse = 'And the river goes on and the river goes by, and nobody asks it to stay.';
    const text = Array.from({ length: 60 }, (_, n) => (n % 3 ? verse : `Line ${n} of it.`)).join(
      '\n',
    );
    const page: Page = {
      ...bakery,
      things: Array.from({ length: 30 }, (_, n) => ({
        ...{ id: `t_song${String(n).padStart(4, '0')}`, band: first, is: 'own/words', ver: 1 },
        ...{ look: null, fill: { text: `${text}\nThe end of ${n}.` } },
      })),
    };
    const start = performance.now();
    expect(four(page, shelf, 'page').length).toBeGreaterThan(0);
    expect(performance.now() - start).toBeLessThan(2500);
  });
});

describe('whatever is asked', () => {
  it('a thing that is gone, or a name that means something to a computer, does nothing', () => {
    for (const what of ['paint/ferry', 'ground/linen', id('newphoto'), 'name'])
      expect(mix(rich, shelf, what, 't_gonegone', { files })).toEqual([]);
    for (const what of ['__proto__', 'constructor', 'toString', '', '$&']) {
      expect(() => takers(rich, shelf, what)).not.toThrow();
      expect(() => mix(rich, shelf, what, 'page')).not.toThrow();
      expect(four(rich, shelf, what)).toEqual([]);
    }
  });

  const large = (bands: number, things: number): Page => ({
    ...bakery,
    bands: Array.from({ length: bands }, (_, n) => ({
      ...{ id: `b_many${String(n).padStart(4, '0')}`, room: '', way: 'one' as const },
    })),
    things: Array.from({ length: things }, (_, n) => ({
      ...{ id: `t_many${String(n).padStart(4, '0')}`, is: 'own/words', ver: 1, look: null },
      band: `b_many${String(n % bands).padStart(4, '0')}`,
      fill: { text: `Words number ${n}` },
    })),
  });
  it('the largest page still has four other websites in it', () => {
    for (const page of [large(30, 90), large(40, 120)])
      expect(four(page, shelf, 'page', { files })).toHaveLength(4);
  });
  it('a full page takes nothing more from another, and says nothing wrong', () => {
    const theirs: Page = { ...musician, open: true };
    for (const thing of theirs.things) {
      const got = parts(theirs, large(40, 120), shelf, { thing: thing.id, on: 't_many0003' });
      expect(got.map((one) => one.part)).not.toContain('all');
    }
    const strange = { ...theirs, things: theirs.things.map((one) => ({ ...one, is: 'small/no' })) };
    for (const thing of strange.things)
      expect(() => parts(strange, bakery, shelf, { thing: thing.id })).not.toThrow();
  });
  it('the same seed twice names two different things', () => {
    const theirs: Page = { ...musician, open: true };
    const thing = theirs.things.find((one) => !one.is.startsWith('core/'))?.id as string;
    const take = (page: Page) =>
      parts(theirs, page, shelf, { thing, seed: 'same' }).find((one) => one.part === 'all')?.ops;
    const once = apply(bakery, take(bakery) ?? []).page;
    const twice = apply(once, take(once) ?? []);
    expect(twice.left).toEqual([]);
    expect(twice.page.things).toHaveLength(bakery.things.length + 2);
    expect(new Set(twice.page.bands.map((one) => one.id)).size).toBe(twice.page.bands.length);
  });
  it('what somebody typed among an element’s settings stays theirs', () => {
    const page: Page = {
      ...musician,
      open: true,
      things: [
        {
          ...{ id: 't_theirs00', band: musician.bands[0]?.id as string, ver: 1, fill: {} },
          is: 'small/take-one',
          look: { ink: 'Anna 0812345' },
        },
      ],
    };
    for (const one of parts(page, bakery, shelf, { thing: 't_theirs00' }))
      expect(JSON.stringify(one.ops)).not.toContain('Anna');
  });
  it('a loose part may hold a thing without a place', () => {
    const loose: Page = {
      ...bakery,
      bands: bakery.bands.map((one) => (one.id === first ? { ...one, way: 'free' } : one)),
    };
    const ink = {
      ...files,
      [id('newphoto')]: { ...picture(id('newphoto')), sort: 'ink' as const },
    };
    for (const thing of loose.things)
      expect(() => mix(loose, shelf, id('newphoto'), thing.id, { files: ink })).not.toThrow();
  });
});
