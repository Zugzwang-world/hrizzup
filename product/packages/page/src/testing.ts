import { clean } from './apply.ts';
import { PLAIN_LOOK } from './empty.ts';
import { OWN } from './limits.ts';
import { pathOf } from './path.ts';
import type { Band, Box, Json, List, Op, Page, Thing } from './types.ts';

/** Random pages and changes for tests, the same ones for the same seed. Never used by the product. */
export type Random = {
  /** 0 up to, not including, 1. */
  next(): number;
  whole(least: number, most: number): number;
  one<T>(from: readonly T[]): T;
  chance(share: number): boolean;
  id(start: string, count: number): string;
};

export function random(seed: number): Random {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const whole = (least: number, most: number) => least + Math.floor(next() * (most - least + 1));
  const one = <T>(from: readonly T[]): T => from[whole(0, from.length - 1)] as T;
  return {
    next,
    whole,
    one,
    chance: (share) => next() < share,
    id: (start, count) =>
      start +
      Array.from({ length: count }, () => one([...'abcdefghijklmnopqrstuvwxyz0123456789'])).join(
        '',
      ),
  };
}

/** Every text on a random page is one word nobody else uses, so a test can look for it. `say` makes them. */
export function randomPage(
  r: Random,
  say: (what: string) => string = (what) => `${what}${r.id('', 6)}`,
): Page {
  const file = () => r.id('f_', 16);
  const some = <T>(least: number, most: number, make: (i: number) => T): T[] =>
    Array.from({ length: r.whole(least, most) }, (_, i) => make(i));
  const maybe = <T>(key: string, make: () => T): { [key: string]: T } =>
    r.chance(0.5) ? { [key]: make() } : {};

  const lists: List[] = some(0, 4, () => ({
    id: r.id('l_', 8),
    name: say('list'),
    items: some(0, 6, () => ({
      id: r.id('i_', 8),
      name: say('item'),
      ...maybe('price', () => say('price')),
      ...maybe('note', () => say('note')),
      ...maybe('off', () => r.chance(0.5)),
      ...(r.chance(0.3) ? { picture: file() } : {}),
    })),
  }));
  const rooms = some(0, 3, () => ({
    id: r.id('r_', 8),
    word: r.id('w', 8),
    name: say('room'),
  }));
  const bands: Band[] = some(1, 8, () => ({
    id: r.id('b_', 8),
    room: r.chance(0.5) || rooms.length === 0 ? '' : r.one(rooms).id,
    way: r.one(['one', 'side', 'grid', 'strip', 'list', 'full', 'free'] as const),
    ...(r.chance(0.4) ? { title: say('title') } : {}),
    ...(r.chance(0.2) ? { ground: { sort: 'photo' as const, file: file() } } : {}),
    ...(r.chance(0.1) ? { hidden: true as const } : {}),
  }));
  const links = some(0, 4, () => ({
    id: r.id('u_', 6),
    to: `https://${say('to')}.example`,
    says: say('link'),
  }));
  const froms = [
    ...lists.map((list) => ({ $from: `lists/${list.id}`, as: 'rows' })),
    { $from: 'facts/phone' },
    { $from: 'facts/place/city' },
    { $from: 'facts/links' },
    { $from: 'name' },
  ];
  const things: Thing[] = some(0, 14, () => {
    const is = r.chance(0.4) ? r.one(OWN) : r.one(['test/board', 'test/card', 'core/test']);
    const fill: { [key: string]: Json } = {
      words: say('words'),
      ...(r.chance(0.5) ? { rows: r.one(froms) } : {}),
      ...(r.chance(0.4)
        ? { own: some(1, 4, () => ({ id: r.id('i_', 8), name: say('inner'), picture: file() })) }
        : {}),
      ...(r.chance(0.3) ? { plain: some(1, 4, () => say('plain')) } : {}),
    };
    return {
      id: r.id('t_', 8),
      band: r.one(bands).id,
      is,
      ver: 1,
      fill: is === 'own/facts' ? {} : fill,
      look: { ...maybe('shade', () => say('look')) },
      ...(r.chance(0.4)
        ? { at: { phone: box(r), ...(r.chance(0.3) ? { wide: box(r) } : {}) } }
        : {}),
      ...(r.chance(0.2) ? { back: { words: say('back'), picture: file() } } : {}),
      ...(r.chance(0.2) && rooms.length > 0 ? { does: { open: r.one(rooms).id } } : {}),
      ...(r.chance(0.2) ? { tone: { night: r.whole(0, 100) } } : {}),
      ...(r.chance(0.1) ? { hidden: true as const } : {}),
    };
  });
  return clean({
    v: 2,
    kind: r.one(['person', 'business', 'organisation'] as const),
    name: say('name'),
    line: say('line'),
    facts: {
      ...maybe('loves', () => some(1, 4, () => say('love'))),
      ...(r.chance(0.7) ? { phone: say('phone') } : {}),
      ...(r.chance(0.7) ? { mail: say('mail') } : {}),
      ...(r.chance(0.7) ? { place: { words: say('street'), city: say('city') } } : {}),
      ...(r.chance(0.5) ? { links } : {}),
      ...(r.chance(0.4)
        ? { song: { link: `https://${say('song')}.example`, title: say('song'), cover: file() } }
        : {}),
    },
    lists,
    look: r.chance(0.3) ? { ...PLAIN_LOOK, ground: { sort: 'photo', file: file() } } : PLAIN_LOOK,
    rooms,
    bands,
    things,
    open: r.chance(0.5),
  });
}

const box = (r: Random): Box => ({
  x: r.whole(-200, 900),
  y: r.whole(0, 900),
  w: r.whole(20, 700),
  h: r.whole(20, 700),
  r: r.whole(-180, 180),
});

/** One random change of a page: most of them sensible, some of them of things that aren't there. */
export function randomOp(r: Random, page: Page): Op {
  // A change can have turned a list into something else: the next one has to live with it.
  const listOf = (list: 'things' | 'bands'): { id: string }[] =>
    Array.isArray(page[list]) ? page[list].filter((one) => typeof one?.id === 'string') : [];
  const bandIds = ['b_gone', ...listOf('bands').map((one) => one.id)];
  const thingIds = ['t_gone', ...listOf('things').map((one) => one.id)];
  const paths: string[] = [];
  const lists: string[] = [];
  const ids = new Map<string, string[]>();
  const walk = (value: unknown, parts: string[]) => {
    if (parts.length > 0) paths.push(pathOf(...parts));
    if (Array.isArray(value)) {
      const here = pathOf(...parts);
      lists.push(here);
      ids.set(
        here,
        value.map((one) => one?.id).filter((id) => typeof id === 'string'),
      );
      for (const [i, one] of value.entries()) walk(one, [...parts, one?.id ?? String(i)]);
    } else if (typeof value === 'object' && value !== null) {
      for (const [key, one] of Object.entries(value)) walk(one, [...parts, key]);
    }
  };
  walk(page, []);
  const value = (): Json =>
    r.one<Json>([
      r.whole(-500, 500),
      `text ${r.id('', 4)}`,
      true,
      null,
      {},
      [],
      [1, 2],
      { b: 1, a: { d: 2, c: 3 } },
      [{ id: r.id('i_', 4), name: 'x' }],
      { id: r.id('i_', 4) },
    ]);
  const made = (list: string): { id: string } & { [key: string]: Json } =>
    list === 'things'
      ? {
          id: r.id('t_', 8),
          band: r.one(bandIds),
          is: 'own/words',
          ver: 1,
          fill: { words: 'new' },
          look: {},
          at: { phone: box(r) },
          ...(r.chance(0.3) ? { tone: {} } : {}),
        }
      : list === 'bands'
        ? { id: r.id('b_', 8), room: r.chance(0.7) ? '' : 'r_gone', way: 'one' }
        : { id: r.id('i_', 8), name: 'new' };
  const list = r.one([...lists, 'things', 'things', 'bands', 'nothing/here']);
  const inside = [...(ids.get(list) ?? []), 'x_gone'];
  const at = r.one(paths);
  const deeper = `${at}/${r.one(['tone', 'night', 'words', 'x', '0', '1', '2', 'at', 'phone', 'a~1b'])}`;
  switch (r.whole(0, 9)) {
    case 0:
    case 1:
      return { do: 'set', at, to: value() };
    case 2:
      return { do: 'set', at: deeper, to: value() };
    case 3: {
      const thing = r.one(thingIds);
      return r.one<Op>([
        { do: 'set', at: `things/${thing}/at/phone/x`, to: r.whole(-600, 900) },
        { do: 'set', at: `things/${thing}/at/phone/w`, to: r.whole(1, 2000) },
        {
          do: 'set',
          at: `things/${thing}/at`,
          to: { phone: box(r), wide: box(r) } as unknown as Json,
        },
        { do: 'set', at: `things/${thing}/tone/loud`, to: r.whole(0, 100) },
        { do: 'set', at: `things/${thing}/tone`, to: {} },
        { do: 'cut', at: `things/${thing}/tone/night` },
        { do: 'set', at: `things/${thing}/band`, to: r.one(bandIds) },
        { do: 'add', in: `things/${thing}/fill/fresh`, one: { id: 'i_1' }, after: null },
      ]);
    }
    case 4:
      return { do: 'cut', at };
    case 5:
    case 6:
      return {
        do: 'add',
        in: list,
        one: made(list),
        ...(r.chance(0.3) ? {} : { after: r.chance(0.2) ? null : r.one(inside) }),
      };
    case 7:
      return { do: 'drop', in: list, id: r.one(inside) };
    default:
      return {
        do: 'move',
        in: list,
        id: r.one(inside),
        after: r.chance(0.2) ? null : r.one(inside),
      };
  }
}
