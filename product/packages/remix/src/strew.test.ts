import { type Box, isWordy } from '@hrizzup/page';
import { describe, expect, it } from 'vitest';

import { Desk } from './desk.ts';
import { bakery, musician, shelf } from './fixtures/pages.ts';
import { type Answer, moves, together } from './moves.ts';
import type { Page, Thing } from './page.ts';
import { tallIn } from './strew.ts';

const nextTo = (page: Page, got: Answer): Desk => {
  if (!got.ok) throw new Error(got.says);
  const desk = new Desk(page, shelf);
  desk.do(...got.ops);
  return desk;
};
/** How much of the smaller of two lies over the other, as if neither were turned. */
function over(a: Box, b: Box): number {
  const wide = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const high = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return wide > 0 && high > 0 ? (wide * high) / Math.min(a.w * a.h, b.w * b.h) : 0;
}
/** Every pair in a loose part where one of the two has words, with how much one covers of the other. */
function covered(page: Page, band: string, sheet: 'phone' | 'wide') {
  const desk = new Desk(page, shelf);
  const boxes = desk.within(band).flatMap((one) => {
    const box = one.at?.[sheet];
    return box
      ? [{ one, box: { ...box, h: Math.max(box.h, tallIn(desk, one, box.w, sheet)) } }]
      : [];
  });
  return boxes.flatMap((a, i) =>
    boxes
      .slice(i + 1)
      .filter((b) => isWordy(a.one) || isWordy(b.one))
      .map((b) => ({ of: `${a.one.id} ${b.one.id}`, is: over(a.box, b.box) })),
  );
}

/**
 * What a browser drew, in the units of a loose sheet: each thing in a box this wide, on a phone in the serif typeface and on a
 * laptop in the typewriter's, in Chromium, 28 December 2026. Fixed numbers, so that a wrong guess can't agree with itself.
 */
const VAN =
  'It began with one oven and a borrowed van, and nobody thought that it would last a winter. ';
const links = Array.from({ length: 8 }, (_, n) => ({
  id: `k_${n}`,
  to: `https://example.com/${n}`,
  says: n % 2 ? `A longer name for link number ${n} that wraps` : `Link ${n}`,
}));
const hill = (n: number, says?: string) => ({
  id: `p_${n}`,
  picture: 'f_hill000000000000',
  ...(says ? { says } : {}),
});
const four = [1, 2, 3, 4];
const DRAWN: readonly [string, object, object, readonly number[], readonly number[]][] = [
  [
    'title',
    { text: 'Example & Daughter', under: 'Frames, glass and a little advice' },
    { size: 'big' },
    [336, 165],
    [562, 255],
  ],
  ['title', { text: 'Open late' }, { size: 'huge' }, [336, 83], [562, 125]],
  ['words', { text: VAN.repeat(4) }, {}, [300, 302], [266, 426]],
  ['words', { text: VAN }, { as: 'lead' }, [300, 128], [266, 193]],
  ['words', { text: VAN }, { as: 'hand', size: 'big' }, [300, 167], [266, 167]],
  ['words', { text: VAN }, { as: 'quote', size: 'big' }, [300, 151], [266, 214]],
  ['links', { links: { $from: 'facts/links' } }, {}, [300, 654], [266, 645]],
  ['links', { links: { $from: 'facts/links' } }, { as: 'buttons' }, [300, 702], [266, 800]],
  [
    'list',
    {
      title: 'Frames',
      items: [0, 1, 2, 3, 4, 5].map((n) => ({
        id: `i_${n}`,
        name: `Frame number ${n}`,
        price: '£40',
        ...(n % 2 ? { note: VAN.slice(0, 80) } : {}),
      })),
    },
    {},
    [300, 659],
    [266, 806],
  ],
  [
    'day',
    {
      day: '2026-12-01',
      title: 'The day the van broke down',
      text: VAN.repeat(3),
      place: 'Leeds',
      people: 'Example Friend',
      pictures: [hill(1, 'The hill'), hill(2)],
    },
    {},
    [300, 568],
    [266, 627],
  ],
  [
    'pictures',
    { pictures: four.map((n) => hill(n, `Line ${n}`)) },
    { way: 'one' },
    [178, 718],
    [299, 1082],
  ],
  ['pictures', { pictures: four.map((n) => hill(n)) }, { way: 'two' }, [181, 138], [301, 228]],
  ['pictures', { pictures: four.map((n) => hill(n)) }, { way: 'wall' }, [188, 599], [315, 873]],
  ['pictures', { pictures: four.map((n) => hill(n)) }, { way: 'strip' }, [188, 599], [315, 930]],
  [
    'picture',
    { picture: 'f_hill000000000000', says: 'The hill behind the shop' },
    {},
    [167, 191],
    [280, 250],
  ],
  ['link', { to: 'https://example.com/', says: 'Come in' }, {}, [300, 64], [266, 64]],
  [
    'player',
    { link: 'https://example.com/song', title: 'A song', by: 'Somebody' },
    {},
    [178, 316],
    [299, 407],
  ],
];

describe('how tall a thing comes out', () => {
  it.each(DRAWN)(
    'own/%s %o %o: never shorter than a browser draws it, nor twice as tall',
    (is, fill, look, phone, wide) => {
      const thing = {
        id: 't_measured',
        band: 'b_top',
        is: `own/${is}`,
        ver: 1,
        fill,
        look,
      } as Thing;
      for (const [text, loud, [w, h]] of [
        ['serif', 50, phone],
        ['typewriter', is === 'title' && phone[1] === 83 ? 50 : 90, wide],
      ] as const) {
        const page: Page = {
          ...bakery,
          facts: { ...bakery.facts, links },
          look: {
            ...bakery.look,
            ...{ text, letters: { ...bakery.look.letters, way: 'plain' } },
            dials: { ...bakery.look.dials, loud },
          },
        };
        const tall = tallIn(
          { page, record: () => ({}) as never, shapes: {} },
          thing,
          w as number,
          text === 'serif' ? 'phone' : 'wide',
        );
        expect(tall, `${text} ${w}`).toBeGreaterThan((h as number) * 0.97);
        expect(tall, `${text} ${w}`).toBeLessThan((h as number) * 1.75);
      }
    },
  );
});

const LONG = 'A much longer name than the one that stood here before';

describe('things put down on a table', () => {
  for (const page of [bakery, musician]) {
    for (const { id, way } of page.bands) {
      if (way === 'free') continue;
      it(`${page.name}, ${id}: nothing lies over words, on a phone or a laptop`, () => {
        const next = nextTo(page, moves(page, shelf, { do: 'band', on: id, way: 'free' }));
        for (const sheet of ['phone', 'wide'] as const) {
          expect(covered(next.page, id, sheet).filter((pair) => pair.is > 0.02)).toEqual([]);
        }
      });
    }
  }

  it('make room when words among them grow, and otherwise stay where somebody put them', () => {
    const before = musician.things.filter((one) => one.band === 'b_wall');
    const got = together(musician, shelf, [
      { do: 'look', on: 't_name0000', set: { size: 'huge' } },
      { do: 'fact', fact: 'name', to: LONG, said: LONG },
    ]);
    const next = nextTo(musician, got);
    const title = next.thing('t_name0000');
    const low = (title.at?.phone.y ?? 0) + tallIn(next, title, title.at?.phone.w ?? 0, 'phone');
    for (const one of before) {
      const now = next.thing(one.id).at?.phone as Box;
      const was = one.at?.phone as Box;
      expect(now.x).toBe(was.x);
      expect(now.y).toBeGreaterThanOrEqual(was.y);
      if (was.y > 200) expect(now.y).toBeGreaterThan(low - 40);
    }
  });

  it('nothing ends under a title that grew above it', () => {
    for (const start of [bakery, musician]) {
      const first = start.things.find((one) => one.is === 'own/title') as Thing;
      const free = nextTo(start, moves(start, shelf, { do: 'band', on: first.band, way: 'free' }));
      const from = first.at ? start : free.page;
      const next = nextTo(
        from,
        moves(from, shelf, { do: 'look', on: first.id, set: { size: 'huge' } }),
      );
      for (const sheet of ['phone', 'wide'] as const)
        for (const { of, is } of covered(next.page, first.band, sheet))
          if (of.includes(first.id)) {
            const was = covered(from, first.band, sheet).find((one) => one.of === of)?.is ?? 0;
            expect(is, `${sheet} ${of}`).toBeLessThanOrEqual(Math.max(was, 0.02));
          }
    }
  });

  it('go down as large as their words are in the end, and stay where somebody moved one', () => {
    const first = bakery.things.find((one) => one.is === 'own/title') as {
      id: string;
      band: string;
    };
    const free = { do: 'band', on: first.band, way: 'free' } as const;
    const large = { do: 'look', on: first.id, set: { size: 'huge' } } as const;
    const next = nextTo(bakery, together(bakery, shelf, [free, large]));
    expect(next.page).toEqual(nextTo(bakery, together(bakery, shelf, [large, free])).page);
    const moved = { do: 'place', on: first.id, where: 'turned a little' } as const;
    const by = nextTo(bakery, together(bakery, shelf, [free, moved, large])).thing(first.id);
    expect(by.at?.phone.r).not.toBe(next.thing(first.id).at?.phone.r);
  });
});

describe('what is moved in a loose part', () => {
  const plain = new Desk(bakery, shelf);
  const band = plain.page.bands[0]?.id as string;
  const own = (id: string, is: string, fill: object): Thing => ({
    ...{ id, band, is, ver: 1, look: {}, fill: fill as Thing['fill'] },
  });
  const page: Page = {
    ...bakery,
    bands: [{ id: band, room: '', way: 'one' }],
    rooms: [],
    things: [
      own('t_name0000', 'own/title', { text: 'Example & Daughter', under: 'Frames and glass' }),
      own('t_long0000', 'own/words', { text: VAN.repeat(4) }),
      own('t_photo001', 'own/picture', { picture: 'f_ovendoor22000000' }),
      own('t_links001', 'own/links', { links: { $from: 'facts/links' } }),
      own('t_photo002', 'own/picture', { picture: 'f_whiteloaf1000000' }),
      own('t_short000', 'own/words', { text: VAN }),
      own('t_menu0001', 'own/list', { items: { $from: 'lists/l_bread', as: 'own' } }),
      own('t_photo003', 'own/picture', { picture: 'f_ovendoor22000000' }),
    ],
  };
  const loose = nextTo(
    page,
    moves(page, shelf, { do: 'band', on: band, way: 'free' }, { by: 'hand', seed: 'loose' }),
  ).page;
  const ids = loose.things.map((one) => one.id);
  const wheres = [
    ...ids.flatMap((id) => [`above ${id}`, `below ${id}`, `beside ${id}`]),
    ...[
      'half',
      'a third',
      'full width',
      'bigger',
      'on the left',
      'on the right',
      'turned by 20',
      'turned by 45',
    ],
  ];
  it.each(['phone', 'wide'] as const)('covers no words, on the %s', (sheet) => {
    const before = new Map(covered(loose, band, sheet).map((one) => [one.of, one.is]));
    for (const id of ids)
      for (const where of wheres) {
        if (where.endsWith(id)) continue;
        const got = moves(loose, shelf, { do: 'place', on: id, where }, { by: 'hand' });
        if (!got.ok) continue;
        for (const { of, is } of covered(nextTo(loose, got).page, band, sheet)) {
          const [a, b] = of.split(' ');
          const was = before.get(of) ?? before.get(`${b} ${a}`) ?? 0;
          expect(is, `${id} ${where}: ${of}`).toBeLessThanOrEqual(Math.max(was, 0.02));
        }
      }
  });
  it('lies under words that have grown, when it is new', () => {
    const grown: Page = {
      ...loose,
      things: loose.things.map((one) =>
        one.id === 't_photo003' || one.id === 't_menu0001' || one.id === 't_short000'
          ? { ...one, fill: { ...(one.fill as object), text: VAN.repeat(12) }, is: 'own/words' }
          : one,
      ),
    };
    const move = { do: 'own', what: 'words', text: 'One more line', where: `in ${band}` } as const;
    const now = nextTo(grown, moves(grown, shelf, move, { by: 'hand', seed: 'new' })).page;
    const made = now.things.at(-1)?.id as string;
    for (const sheet of ['phone', 'wide'] as const)
      for (const { of, is } of covered(now, band, sheet))
        if (of.includes(made)) expect(is, `${sheet} ${of}`).toBeLessThan(0.02);
  });
  it('stays the way it was put where nothing is in its way', () => {
    const got = moves(loose, shelf, { do: 'place', on: 't_photo003', where: 'below t_menu0001' });
    const now = nextTo(loose, got).page;
    const order = (it: Page) =>
      it.things
        .filter((one) => one.id !== 't_photo003')
        .sort((a, b) => (a.at?.phone.y ?? 0) - (b.at?.phone.y ?? 0))
        .map((one) => one.id);
    expect(order(now)).toEqual(order(loose));
  });
});
