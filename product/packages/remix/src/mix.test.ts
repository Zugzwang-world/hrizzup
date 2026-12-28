import { apply, type FileFacts, newStops, type Page, same } from '@hrizzup/page';
import { shelf as elements } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { bakery, shelf as made, musician } from './fixtures/pages.ts';
import { unsound } from './fixtures/sound.ts';
import { type MixWay, mix, takers } from './mix.ts';
import { several } from './moves.ts';
import { parts } from './take.ts';

const shelf = {
  get: (key: string, version?: number) => made.get(key) ?? elements.get(key, version),
  cards: elements.cards,
};
const file = (id: string, sort: FileFacts['sort'], colours?: string[]): FileFacts => ({
  id,
  sort,
  bytes: 1,
  url: '',
  ...(colours ? { colours } : {}),
});
const PHOTO = 'f_newphoto00000000';
const CUT = 'f_newcut0000000000';
const SOUND = 'f_newsound00000000';
const INK = 'f_newink0000000000';
const files = Object.fromEntries(
  [
    ...[...JSON.stringify([bakery, musician]).matchAll(/f_[A-Za-z0-9]{16}/g)].map(([id]) =>
      file(id, 'picture'),
    ),
    file(PHOTO, 'picture', ['#223344', '#eeddcc', '#cc4422']),
    file(CUT, 'cut'),
    file(SOUND, 'sound'),
    file(INK, 'ink'),
  ].map((one) => [one.id, one]),
);
const full = several(
  bakery,
  shelf,
  [
    { do: 'put', what: 'small/eleven-left', from: 'l_bread' },
    { do: 'put', what: 'small/corner-samples' },
    { do: 'put', what: 'small/bell-plate' },
    { do: 'fact', fact: 'link', to: { to: 'https://example.com/', says: 'Elsewhere' }, said: 'x' },
  ],
  { by: 'hand', seed: 'mix' },
).page;
const of = (page: Page, is: string) => page.things.find((one) => one.is === is)?.id as string;
const ways = (what: string, is: string, page = full) =>
  mix(page, shelf, what, of(page, is), { files });
const labels = (all: readonly MixWay[]) => all.map((one) => one.label);

describe('one thing laid on another', () => {
  it('has different sensible meanings for a photo, the plainest first', () => {
    expect(labels(ways(PHOTO, 'small/eleven-left'))).toEqual([
      'As its wall',
      'Behind it',
      'The page in its colours',
      'Beside it',
    ]);
    expect(labels(ways(PHOTO, 'small/corner-samples'))[0]).toBe('In it');
    expect(labels(ways(PHOTO, 'example/board'))).toContain('In its colours');
    expect(labels(ways(PHOTO, 'own/title'))).not.toContain('In it');
  });
  it('takes a list the ways its element knows', () => {
    expect(labels(ways('l_bread', 'small/bell-plate'))[0]).toBe('In it');
    expect(labels(ways('l_bread', 'own/title'))).toEqual(['Beside it']);
  });
  it('knows a cut-out from a photo, a drawing and a sound', () => {
    expect(labels(ways(CUT, 'own/words'))).toEqual(['Lying on it', 'Beside it']);
    expect(labels(ways(INK, 'own/words'))).toEqual(['Lying on it', 'Beside it']);
    expect(ways(SOUND, 'small/bell-plate')[0]).toMatchObject({
      label: 'In it',
      says: 'Poured a recording into Ring the right one',
    });
    expect(labels(ways(SOUND, 'own/words'))).toEqual(['Under it']);
  });
  it('writes their links into an element as entries a link can hide', () => {
    const [way] = ways('facts/links', 'small/bell-plate');
    const page = apply(full, way?.ops ?? []).page;
    const plate = page.things.find((one) => one.is === 'small/bell-plate');
    expect(plate?.fill).toMatchObject({ ways: [{ id: page.facts.links?.[0]?.id }] });
  });
  it('lets one thing go into another, or become what it is', () => {
    const [menu, photo] = [of(full, 'example/board'), of(full, 'own/picture')];
    expect(labels(mix(full, shelf, menu, of(full, 'small/bell-plate'), { files }))).toEqual([
      'In it',
      'Becomes one too',
    ]);
    expect(labels(mix(full, shelf, photo, menu, { files }))).toEqual(['Behind it', 'Lying on it']);
  });
  it('shows a photo poured into a link: the link becomes a card with it', () => {
    const elsewhere = { id: 't_elsewhere', is: 'own/link', ver: 1, look: { as: 'line' } };
    const fill = { to: 'https://example.com/', says: 'Elsewhere' };
    const page: Page = {
      ...full,
      things: [...full.things, { ...elsewhere, band: full.bands[0]?.id as string, fill }],
    };
    const way = ways(PHOTO, 'own/link', page).find((one) => one.label.startsWith('In it'));
    const link = apply(page, way?.ops ?? []).page.things.find((one) => one.is === 'own/link');
    expect(link?.look).toMatchObject({ as: 'card' });
    expect(JSON.stringify(link?.fill)).toContain(PHOTO);
  });

  it('parts two that have nothing for each other', () => {
    expect(ways(of(full, 'own/title'), 'own/title')).toEqual([]);
    expect(mix(full, shelf, 'f_nothere000000000', 't_nobody00', { files }).length).toBeLessThan(2);
    expect(mix(full, shelf, 'l_nobody', 'page')).toEqual([]);
    expect(mix(full, shelf, 'facts/mail', 'page')).toEqual([]);
  });

  let met = 0;
  // Every pair, in groups, so that none of them nears the time a test may take on a busy machine.
  it.each(
    [full, musician].flatMap((page) =>
      Array.from({ length: 6 }, (_, group) => [page.name, group, page] as const),
    ),
  )(
    'whatever meets whatever: a page that can be shown, and one step back (%s, %i)',
    (_, group, page) => {
      const whats = [
        PHOTO,
        CUT,
        SOUND,
        INK,
        ...page.lists.map((one) => one.id),
        ...['name', 'line', 'facts/song', 'facts/links', 'facts/phone', 'facts/place/words'],
        ...['ground/linen', 'ground/sky', 'paint/cinema'],
        ...['small/press-play', 'small/the-rail', 'example/frame', 'core/release', 'own/words'],
        ...page.things.map((one) => one.id),
      ];
      const tos = ['page', ...page.bands.map((one) => one.id), ...page.things.map((one) => one.id)];
      for (const what of whats.filter((_, n) => n % 6 === group)) {
        for (const to of tos) {
          const all = mix(page, shelf, what, to, { files, seed: 's' });
          expect(all.length).toBeLessThanOrEqual(4);
          expect(new Set(labels(all)).size).toBe(all.length);
          for (const way of all) {
            met++;
            const step = apply(page, way.ops);
            const told = `${what} on ${to}, ${way.label}`;
            expect(
              newStops(page, step.page, shelf).map((one) => one.says),
              told,
            ).toEqual([]);
            expect(unsound(step.page, shelf), told).toEqual([]);
            expect(step.left, told).toEqual([]);
            expect(same(apply(step.page, step.back).page, page), told).toBe(true);
            expect(same(step.page.facts, page.facts), told).toBe(true);
            expect(way.label.length, told).toBeLessThanOrEqual(24);
          }
        }
      }
    },
  );
  it('and those are many hundred', () => {
    expect(met).toBeGreaterThan(600);
  });
});

describe('what lights up', () => {
  it('is what can really take it', () => {
    const list = takers(full, shelf, 'l_bread');
    expect(list.things).toContain(of(full, 'small/bell-plate'));
    expect(list.things).not.toContain(of(full, 'own/title'));
    expect(list.elements).toContain('small/departures');
    const photo = takers(full, shelf, PHOTO, { files });
    expect(photo.things).toContain(of(full, 'own/picture'));
    expect(photo.elements).toContain('small/contact-sheet');
    expect(takers(full, shelf, SOUND, { files }).things).toEqual([of(full, 'small/bell-plate')]);
    expect(takers(full, shelf, 'name').things).toContain(of(full, 'own/title'));
  });
  it('is found while a finger is on its way', () => {
    const began = performance.now();
    for (let n = 0; n < 20; n++) takers(full, shelf, PHOTO, { files });
    expect((performance.now() - began) / 20).toBeLessThan(25);
    // the largest page there can be, and something from it in somebody's hand
    const large: Page = {
      ...full,
      things: Array.from({ length: 120 }, (_, n) => {
        const one = full.things[n % full.things.length] as Page['things'][number];
        return { ...one, id: `t_many${String(n).padStart(4, '0')}` };
      }),
    };
    for (const what of [large.things[3]?.id as string, 'small/departures']) {
      takers(large, shelf, what, { files });
      const start = performance.now();
      takers(large, shelf, what, { files });
      expect(performance.now() - start, what).toBeLessThan(150);
    }
  });
  it('is what a thing could become, and nothing that would lose something', () => {
    for (const what of ['small/departures', 'small/take-one', 'small/contact-sheet'])
      for (const id of takers(full, shelf, what).things)
        expect(
          mix(full, shelf, what, id).map((one) => one.label),
          `${what} on ${id}`,
        ).toContain('It becomes this');
  });
});

describe('one thing only from another page', () => {
  const theirs: Page = { ...musician, open: true };
  it('is one layer of its look', () => {
    const all = parts(theirs, bakery, shelf);
    expect(all.map((one) => one.label)).toContain('Its colours');
    const colours = all.find((one) => one.part === 'colours');
    const page = apply(bakery, colours?.ops ?? []).page;
    expect(page.look.colours).toEqual(theirs.look.colours);
    expect(page.look.text).toBe(bakery.look.text);
  });
  it('leaves out what nobody would see on this page', () => {
    const plain: Page = {
      ...bakery,
      bands: bakery.bands.map(({ title: _title, ...band }) => band),
      things: bakery.things
        .filter((one) => one.is === 'own/words')
        .map((one) => ({ ...one, look: null })),
    };
    const titled: Page = {
      ...plain,
      bands: plain.bands.map((band) => ({ ...band, title: 'Example' })),
    };
    const lettered: Page = {
      ...theirs,
      look: { ...theirs.look, letters: { way: 'print', set: '' } },
    };
    const offered = (page: Page) => parts(lettered, page, shelf).map((one) => one.part);
    expect(offered(plain)).toContain('colours');
    expect(offered(plain)).not.toContain('letters');
    expect(offered(plain)).not.toContain('hand');
    expect(offered(titled)).toContain('letters');
  });
  it('is nothing from a page that isn’t open to others', () => {
    expect(parts({ ...musician, open: false }, bakery, shelf)).toEqual([]);
  });
  it('never brings their words, photos or facts, and says for ever where it came from', () => {
    const mine = JSON.stringify(bakery);
    for (const thing of theirs.things) {
      for (const on of [undefined, bakery.things[1]?.id]) {
        const as = { thing: thing.id, page: 'example', by: 'An example', seed: 's' };
        for (const part of parts(theirs, bakery, shelf, on ? { ...as, on } : as)) {
          const step = apply(bakery, part.ops);
          expect(newStops(bakery, step.page, shelf)).toEqual([]);
          expect(step.left).toEqual([]);
          for (const [id] of JSON.stringify(step.page).matchAll(/f_[A-Za-z0-9]{16}/g))
            expect(mine).toContain(id);
          if (part.part !== 'all') continue;
          expect(step.page.things.at(-1)).toMatchObject({
            is: thing.is,
            fill: {},
            from: { page: 'example', remix: thing.id, by: 'An example' },
          });
        }
      }
    }
  });
});
