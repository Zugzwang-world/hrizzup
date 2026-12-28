import {
  fit as check,
  type ElementRecord,
  type Field,
  type Fields,
  factsShown,
  isEmpty,
  newStops,
  same,
} from '@hrizzup/page';
import { numberIn, pourList, recipeOf, timeIn } from '@hrizzup/shelf';
import { applied, at, isPlainObject } from './apply.ts';
import type { Json, List, Op, Page, Thing } from './page.ts';
import { isOwn, recordAt, type Shelf } from './record.ts';
import { firstWords, isFrom } from './settle.ts';

export type Sort =
  | 'list'
  | 'picture'
  | 'words'
  | 'link'
  | 'sound'
  | 'day'
  | 'drawing'
  /** A number they gave: how many, how heavy, since when. */
  | 'number'
  /** Something they said yes to, or chose: sold out, closed. */
  | 'yes'
  /** What it shows from elsewhere: their hours, the people they met. */
  | 'fact';
/** One thing somebody put into it, and the field it stood in. */
export type Bit = {
  readonly sort: Sort;
  readonly path: string;
  /** The words, the file, the address, the list's id, what they said yes to. */
  readonly value: string;
  /** Where it was filled from, if it was. */
  readonly from?: Json;
};
/** What a thing holds, whatever it is: the lists it is filled from, its pictures, its words, where it leads. */
export type Holds = readonly Bit[];

type Leaf = { path: string; field: Field; value: Json };

/** Every filled field of a thing, down to the single words. */
function leaves(fields: Fields, fill: Json, before = ''): Leaf[] {
  if (typeof fill !== 'object' || fill === null || Array.isArray(fill)) return [];
  const all: Leaf[] = [];
  for (const [name, value] of Object.entries(fill)) {
    const field = Object.hasOwn(fields, name) ? fields[name] : undefined;
    if (!field || value === undefined) continue;
    const path = before + name;
    if (field.kind === 'group' && !isFrom(value))
      all.push(...leaves(field.fields ?? {}, value, `${path}/`));
    else if (field.kind === 'list' && Array.isArray(value)) {
      const of = field.of as Field;
      for (const one of value) {
        if (of.kind === 'group')
          all.push(...leaves(of.fields ?? {}, one, `${path}/${isPlainObject(one) ? one.id : ''}/`));
        else all.push({ path: `${path}/*`, field: of, value: one });
      }
    } else all.push({ path, field, value });
  }
  return all;
}

/** All of it, the words that matter most first. */
export function holds(page: Page, record: ElementRecord, fill: Json): Holds {
  // a drawing is one thing, not a thousand numbers
  if (isOwn(record, 'ink')) {
    const { lines, picture, alt } = (fill ?? {}) as Record<string, Json>;
    return [
      ...(lines || picture
        ? [{ sort: 'drawing' as const, path: 'lines', value: JSON.stringify(lines ?? picture) }]
        : []),
      ...(typeof alt === 'string' && alt
        ? [{ sort: 'words' as const, path: 'alt', value: alt }]
        : []),
    ];
  }
  if (isFrom(fill))
    return fill.$from === 'facts/song' && page.facts.song ? songBits(page.facts.song) : [];
  const shown: Bit[] = isOwn(record, 'facts')
    ? FACTS.flatMap((fact) =>
        page.facts[fact] ? [{ sort: 'fact' as const, path: fact, value: fact }] : [],
      )
    : isOwn(record, 'met')
      ? [{ sort: 'fact', path: 'met', value: 'met' }]
      : [];
  const main = firstWords(record.fill, record.about);
  const about = record.about.map((path) => path.replace(/^fill\./, '').replaceAll('.', '/'));
  const rank = (path: string) => {
    if (path === main) return -1;
    const n = about.indexOf(path);
    return n < 0 ? 100 : n;
  };
  const SORTS: Readonly<Record<string, Sort>> = {
    text: 'words',
    long_text: 'words',
    link: 'link',
    date: 'day',
    number: 'number',
  };
  const ours = givenBy(record);
  const typed = leaves(record.fill, fill)
    .flatMap(({ path, field, value }): Bit[] => {
      const from = isFrom(value) ? { from: value } : {};
      const list = isFrom(value) ? /^lists\/([^/]+)$/.exec(value.$from)?.[1] : undefined;
      if (list) return [{ sort: 'list', path, value: list, ...from }];
      if (isFrom(value) && value.$from === 'facts/links') {
        return (page.facts.links ?? []).map((one) => ({
          sort: 'link',
          path,
          value: one.to,
          ...from,
        }));
      }
      const name = path.split('/').at(-1) as string;
      if (field.kind === 'boolean')
        return typeof value === 'boolean' && value !== !!field.default && !ours(name, value)
          ? [{ sort: 'yes', path, value: value ? name : `not ${name}` }]
          : [];
      if (field.kind === 'choice') {
        const said = value !== '' && value !== field.default && !ours(name, value);
        return said && !LOOKS.test(name) ? [{ sort: 'yes', path, value: String(value) }] : [];
      }
      const got = isFrom(value) ? at(page, value.$from) : value;
      if (field.kind === 'number' && (got === field.default || ours(name, got as Json))) return [];
      if ((typeof got !== 'string' && typeof got !== 'number') || got === '') return [];
      const sort =
        field.kind === 'file' ? (field.of === 'sound' ? 'sound' : 'picture') : SORTS[field.kind];
      return sort ? [{ sort, path, value: String(got), ...from }] : [];
    })
    .sort((a, b) => rank(a.path) - rank(b.path));
  return [...typed, ...shown];
}
const FACTS = ['hours', 'place', 'phone', 'mail'] as const;
/** Choices about how an entry looks. Any other says something: sold out, lent to Anna, still to come. */
const LOOKS = /^(shape|cloth|colour|hand|pen|by|look|motif|pic|sheet|house|hat|boots)$/;
/** What a recipe gives every entry is the element's own, not something a person said. */
function givenBy(record: ElementRecord): (name: string, value: Json) => boolean {
  const all = (record.recipes ?? []).map(({ set, vary }) => ({ set, vary }));
  return (name, value) =>
    all.some(
      ({ set, vary }) => set?.[name] === value || vary?.[name]?.some((one) => one === value),
    );
}

const songBits = (song: NonNullable<Page['facts']['song']>): Bit[] => [
  { sort: 'words', path: 'title', value: song.title },
  { sort: 'link', path: 'link', value: song.link },
  ...(song.by ? [{ sort: 'words' as const, path: 'by', value: song.by }] : []),
  ...(song.cover ? [{ sort: 'picture' as const, path: 'cover', value: song.cover }] : []),
];

/** What a photo shows, for people who can't see it. It is read out, never seen. */
export const isAlt = (bit: Bit) => bit.sort === 'words' && /(^|\/)alt$/.test(bit.path);

/** What found no place, as people would say it. */
export function sayLost(page: Page, bit: Bit): string {
  if (bit.sort === 'list')
    return `the list “${page.lists.find((one) => one.id === bit.value)?.name}”`;
  if (bit.sort === 'picture') return 'a photo';
  if (bit.sort === 'sound') return 'the recording';
  if (bit.sort === 'drawing') return 'the drawing';
  if (bit.sort === 'number') return `the number ${bit.value}`;
  if (bit.sort === 'yes') return `that it is “${bit.value}”`;
  if (bit.sort === 'fact') return SHOWS[bit.value] ?? 'what it shows';
  if (bit.sort === 'link')
    return LINK.test(bit.value) ? `the link to ${bit.value.slice(0, 60)}` : 'where it leads';
  const text = bit.value.replace(/\s+/g, ' ');
  return `“${text.length > 60 ? `${text.slice(0, 57).trim()}…` : text}”`;
}

/** All of it, as people would say it: a whole list by its name, and of a list what is missing in it. */
export function sayAll(page: Page, had: Holds, lost: Holds): string[] {
  const inList = (bit: Bit) => /^lists\/([^/]+)\/([^/]+)\/(\w+)$/.exec(bit.path);
  const lists = [...new Set(lost.flatMap((bit) => inList(bit)?.[1] ?? []))].flatMap((id) => {
    const of = (bits: Holds) =>
      bits.map(inList).filter((one) => one?.[1] === id) as RegExpExecArray[];
    const [was, gone] = [of(had), of(lost)];
    if (was.length === gone.length) return sayLost(page, { sort: 'list', path: '', value: id });
    const name = `“${page.lists.find((one) => one.id === id)?.name}”`;
    const items = new Set(gone.map(([, , item]) => item));
    const whole = [...items].filter(
      (item) => !was.some(([path, , one]) => one === item && !gone.some((it) => it[0] === path)),
    );
    const fields = gone.flatMap(([, , item, field]) =>
      whole.includes(item) ? [] : (PLURAL[field ?? ''] ?? []),
    );
    return [
      ...(whole.length
        ? [`${whole.length} ${whole.length === 1 ? 'line' : 'lines'} of ${name}`]
        : []),
      ...[...new Set(fields)].map((field) => `${field} in ${name}`),
    ];
  });
  return [
    ...lists,
    ...lost.filter((bit) => !inList(bit) && !isAlt(bit)).map((bit) => sayLost(page, bit)),
  ];
}
const PLURAL: Readonly<Record<string, string>> = {
  name: 'whole names',
  note: 'whole notes',
  price: 'the prices',
  when: 'the days',
  count: 'the numbers',
  picture: 'the photos',
  sound: 'the recordings',
  link: 'the links',
  off: 'what is sold out',
};

const LINK = /^(https?|mailto|tel):/;
const SHOWS: Readonly<Record<string, string>> = {
  hours: 'the hours',
  place: 'the address',
  phone: 'the phone number',
  mail: 'the mail address',
  met: 'the people they met',
};

// ---------------------------------------------------------------- what of it is still there

const plain = (text: string) => text.replace(/\s+/g, ' ').trim();
/** Words may come apart into lines and sentences, but not be cut or written another way. */
const pieces = (text: string) =>
  text
    .split(/\n+|(?<=[.!?…])\s+/)
    .map(plain)
    .filter(Boolean);

/** How often something stands in a text as itself, counted up to `most`: "4" isn't in "14", nor in "4.20". */
export function standsIn(text: string, one: string, most = Number.POSITIVE_INFINITY): number {
  if (!one) return 0;
  const [first, last] = [/^[\p{L}\p{N}]/u.test(one), /[\p{L}\p{N}]$/u.test(one)];
  const [begins, ends] = [/^\d/.test(one), /\d$/.test(one)];
  let many = 0;
  for (let n = text.indexOf(one); n >= 0 && many < most; n = text.indexOf(one, n + one.length)) {
    const before = text.slice(Math.max(0, n - 2), n);
    const after = text.slice(n + one.length, n + one.length + 2);
    const joined =
      (first && /[\p{L}\p{N}]$/u.test(before)) ||
      (last && /^[\p{L}\p{N}]/u.test(after)) ||
      (begins && /\d[.,:]$/.test(before)) ||
      (ends && /^[.,:]\d/.test(after));
    if (!joined) many++;
  }
  return many;
}
/** So short that it has to be there as often as it was: two breads for "3.50" are two prices, and "Box of 6" isn't the 6 boxes. */
const SHORT = 12;

const isSaid = ({ sort }: Bit) => sort === 'words' || sort === 'number' || sort === 'day';

/** All that is said somewhere. What stands by itself counts each time, a whole sentence that stands there twice only once. */
class Said {
  private readonly single = new Map<string, number>();
  private readonly text: string;
  constructor(all: Holds, but: ReadonlySet<string>) {
    for (const bit of all) {
      if ((!isSaid(bit) && bit.sort !== 'yes') || but.has(bit.path)) continue;
      const one = plain(bit.value);
      this.single.set(one, (this.single.get(one) ?? 0) + 1);
    }
    this.text = [...this.single.keys()].join('\n');
  }
  alone(one: string): number {
    return this.single.get(one) ?? 0;
  }
  times(one: string, most?: number): number {
    return standsIn(this.text, one, most) + Math.max(0, this.alone(one) - 1);
  }
}

/** What was there and isn't any more. */
export function unkept(had: Holds, has: Holds): Bit[] {
  // an entry of a list that still shows is known by its place in it
  const places = new Set(has.map((bit) => bit.path).filter((path) => path.startsWith('lists/')));
  const kept = new Set(had.map((bit) => bit.path).filter((path) => places.has(path)));
  const [before, now] = [new Said(had, kept), new Said(has, kept)];
  const there = new Set(
    has.filter((bit) => !kept.has(bit.path)).map((bit) => `${bit.sort} ${bit.value}`),
  );
  const known = new Map<string, boolean>();
  const stillSaid = (one: string): boolean => {
    const answer =
      known.get(one) ??
      (one.length > SHORT ? now.times(one, 1) > 0 : now.times(one) >= before.times(one));
    known.set(one, answer);
    return answer;
  };
  const isThere = (bit: Bit): boolean => {
    // "Two euros off" doesn't say that it is off
    if (bit.sort === 'yes') return now.alone(plain(bit.value)) >= before.alone(plain(bit.value));
    if (!isSaid(bit)) return there.has(`${bit.sort} ${bit.value}`);
    const all = pieces(bit.value);
    return all.length > 0 && all.every(stillSaid);
  };
  return had.filter((bit) => !kept.has(bit.path) && !isThere(bit));
}

type Item = List['items'][number];
const itemBits = (list: string, one: Item): Bit[] => {
  const bit = (sort: Sort, name: keyof Item, value = one[name]): Bit[] =>
    value === undefined || value === '' || value === false
      ? []
      : [{ sort, path: `lists/${list}/${one.id}/${name}`, value: String(value) }];
  return [
    ...(['name', 'note', 'price', 'when'] as const).flatMap((name) => bit('words', name)),
    ...bit('number', 'count'),
    ...bit('picture', 'picture'),
    ...bit('sound', 'sound'),
    ...bit('link', 'link'),
    ...bit('yes', 'off', one.off ? ('off' as never) : undefined),
  ];
};

/** Of a list an element is filled from: the entries it shows, and what it says of each. */
function entriesOf(page: Page, record: ElementRecord, bit: Bit): Bit[] {
  const list = page.lists.find((one) => one.id === bit.value);
  if (!list) return [];
  const as = isFrom(bit.from) ? bit.from.as : undefined;
  const recipe = as === undefined ? undefined : recipeOf(record, as);
  if (!recipe) return list.items.flatMap((one) => itemBits(list.id, one));
  const to = recipe.to
    .split('/')
    .reduce<Field | undefined>(
      (field, name) =>
        field?.kind === 'group' && Object.hasOwn(field.fields, name)
          ? field.fields[name]
          : undefined,
      { kind: 'group', fields: record.fill },
    );
  const knows = to?.kind === 'list' && to.of.kind === 'group' ? to.of.fields : {};
  // an element may set them in capitals: they are joined, and come back as they are
  const like = (text: string) => plain(text).toLowerCase();
  /** The fields of an entry that are filled from this one of the item: what else stands there was never theirs. */
  const from = (name: string) =>
    Object.entries(recipe.map ?? {}).flatMap(([field, rule]) => {
      const of = typeof rule === 'object' && 'of' in rule ? rule.of : rule;
      return [of].flat().includes(name as never) ? [field] : [];
    });
  const poured = pourList(list.items, recipe);
  return poured.flatMap((entry, n) => {
    const item = list.items[n];
    if (!item || !isPlainObject(entry)) return [];
    return itemBits(list.id, item).filter(({ path, value }) => {
      const name = path.slice(path.lastIndexOf('/') + 1);
      if (name === 'off') return entry.off === true && Object.hasOwn(knows, 'off');
      const values = from(name).flatMap((field) => valuesIn(entry[field]));
      const texts = values.map((one) => like(String(one)));
      if (texts.some((text) => standsIn(text, like(value), 1) > 0)) return true;
      // a price as a number, an hour as a clock says it
      if (name === 'price') {
        const amount = numberIn(value);
        return amount ? values.includes(amount) : texts.includes('free');
      }
      const hour = name === 'when' ? timeIn(value) : undefined;
      return hour !== undefined && texts.includes(hour);
    });
  });
}
const valuesIn = (value: Json | undefined): (string | number)[] =>
  typeof value === 'string' || typeof value === 'number'
    ? [value]
    : typeof value === 'object' && value !== null
      ? Object.values(value).flatMap(valuesIn)
      : [];

/** What an element leaves out of a list it is filled from. */
export function leftOut(page: Page, record: ElementRecord, fill: Json): string[] {
  const lists = holds(page, record, fill).filter((bit) => bit.sort === 'list');
  return lists.flatMap((bit) => {
    const list = page.lists.find((one) => one.id === bit.value);
    const all = list?.items.flatMap((one) => itemBits(list.id, one)) ?? [];
    return sayAll(page, all, unkept(all, entriesOf(page, record, bit)));
  });
}

/** What a thing shows of what it holds: of a list the entries that are seen, and what links are called. */
export function shows(page: Page, record: ElementRecord, fill: Json): Holds {
  return holds(page, record, fill).flatMap((bit): Holds => {
    if (bit.sort === 'list') return entriesOf(page, record, bit);
    if (!isFrom(bit.from) || bit.from.$from !== 'facts/links') return [bit];
    const says = page.facts.links?.find((one) => one.to === bit.value)?.says;
    return says ? [bit, { sort: 'words', path: bit.path, value: says }] : [bit];
  });
}

const FILE = /f_[A-Za-z0-9]{16}/g;
/** Files that lie somewhere else than in a thing: under a part, on an element's wall, on the back. */
const filesIn = (value: unknown): Bit[] =>
  (JSON.stringify(value ?? null).match(FILE) ?? []).map((id) => ({
    sort: 'picture',
    path: '',
    value: id,
  }));

type Known = { readonly bits: Holds; readonly isEmpty: boolean };
/** Things are never changed in place, so what one holds is worked out once for a page's lists and facts. */
const known = new WeakMap<Thing, Known & { of: readonly unknown[] }>();
function thingBits(page: Page, thing: Thing, shelf: Shelf): Known {
  const of = [page.lists, page.facts, page.name, page.line, shelf];
  const had = known.get(thing);
  if (had?.of.every((one, n) => one === of[n])) return had;
  const record = recordAt(shelf, thing.is, thing.ver);
  const { back, does } = thing;
  const facts = new Set<string>(factsShown(thing));
  const bits: Holds = [
    ...(record ? shows(page, record, thing.fill) : filesIn(thing.fill)).filter(
      ({ sort, value }) => sort !== 'fact' || value === 'met' || facts.has(value),
    ),
    ...filesIn(thing.look),
    ...filesIn(back?.picture),
    ...(back?.words ? [{ sort: 'words' as const, path: 'back', value: back.words }] : []),
    ...(does?.open ? [{ sort: 'link' as const, path: 'does', value: does.open }] : []),
  ];
  const now = { of, bits, isEmpty: isEmpty(page, thing, shelf as never) };
  known.set(thing, now);
  return now;
}

/** One place on a page where something of theirs is, and whether a visitor gets to see it. */
type Spot = {
  readonly id: string;
  readonly of: unknown;
  readonly seen: boolean;
  readonly bits: () => Holds;
};
function spots(page: Page, shelf: Shelf): Spot[] {
  const open = new Set(page.bands.filter((one) => !one.hidden).map((one) => one.id));
  const { ground } = page.look;
  const words = (path: string, value: string | undefined): Bit[] =>
    value ? [{ sort: 'words', path, value }] : [];
  return [
    { id: 'page', of: ground, seen: true, bits: () => filesIn(ground) },
    ...page.rooms.map(
      ({ id, name }): Spot => ({ id, of: name, seen: true, bits: () => words('name', name) }),
    ),
    ...page.bands.map(
      (one): Spot => ({
        id: one.id,
        of: [one.ground ?? null, one.title ?? null],
        seen: !one.hidden,
        bits: () => [...filesIn(one.ground), ...words('title', one.title)],
      }),
    ),
    ...page.things.map(
      (one): Spot => ({
        id: one.id,
        of: one,
        seen: !one.hidden && open.has(one.band) && !thingBits(page, one, shelf).isEmpty,
        bits: () => thingBits(page, one, shelf).bits,
      }),
    ),
  ];
}

/** Everything of theirs a visitor meets on a page: in its things, above and under its parts. */
export const theirs = (page: Page, shelf: Shelf): Holds =>
  spots(page, shelf).flatMap((one) => (one.seen ? one.bits() : []));

/**
 * What of theirs a visitor would no longer meet. What they said about themselves and their lists have to stay as they are.
 *
 * Only what differs is compared, so a "4" elsewhere on the page doesn't stand in for the 4 that is gone. What nobody saw before
 * (put aside, not finished) may stay unseen, but it has to be somewhere.
 */
export function lostBetween(was: Page, is: Page, shelf: Shelf): Bit[] | undefined {
  const unchanged = (['name', 'line', 'facts', 'lists'] as const).every((one) =>
    same(was[one], is[one]),
  );
  if (!unchanged) return undefined;
  const [before, after] = [spots(was, shelf), spots(is, shelf)];
  const now = new Map(after.map((one) => [one.id, one]));
  const stays = new Set(
    before
      .filter(({ id, of, seen }) => {
        const one = now.get(id);
        return one?.seen === seen && (one.of === of || same(one.of, of));
      })
      .map((one) => one.id),
  );
  const bitsOf = (all: readonly Spot[], wants: (one: Spot) => boolean) =>
    all.flatMap((one) => (!stays.has(one.id) && wants(one) ? one.bits() : []));
  const aside = bitsOf(before, (one) => !one.seen);
  return [
    ...unkept(
      bitsOf(before, (one) => one.seen),
      bitsOf(after, (one) => one.seen),
    ),
    ...(aside.length
      ? unkept(
          aside,
          bitsOf(after, () => true),
        )
      : []),
  ];
}

/** Something a visitor saw stands there and shows nothing any more: it waits for more than it was given. */
export const emptied = (was: Page, is: Page, shelf: Shelf): boolean =>
  is.things.some((one) => {
    const old = was.things.find(({ id }) => id === one.id);
    return (
      old !== undefined &&
      old !== one &&
      thingBits(is, one, shelf).isEmpty &&
      !thingBits(was, old, shelf).isEmpty
    );
  });

const under = (page: Page, shelf: Shelf) =>
  check(page, shelf as never).filter((one) => one.code === 'covered').length;

/** A page anybody may be offered: it can be published if the one before could, and nothing lies over words that could be read. */
export const isSound = (was: Page, is: Page, shelf: Shelf): boolean =>
  newStops(was, is, shelf as never).length === 0 &&
  (!is.bands.some((one) => one.way === 'free') || under(is, shelf) <= under(was, shelf));

/** As a visitor sees it: a setting nobody touched is the one its maker gave it. */
function asSeen(page: Page, shelf: Shelf): Json {
  const filledIn = (fields: Fields, look: Json): Json => {
    const now = isPlainObject(look) ? look : {};
    return Object.fromEntries([
      ...Object.entries(now),
      ...Object.entries(fields).flatMap(([name, field]): [string, Json][] => {
        if (field.kind === 'group') return [[name, filledIn(field.fields, now[name] ?? {})]];
        const value = now[name] ?? ('default' in field ? field.default : undefined);
        return value === undefined ? [] : [[name, value as Json]];
      }),
    ]);
  };
  return {
    look: page.look as unknown as Json,
    bands: page.bands.map((one) => ({ air: 'normal', edge: 'page', ...one }) as Json),
    things: page.things.map((one) => {
      const record = recordAt(shelf, one.is, one.ver);
      return { ...one, look: record ? filledIn(record.look, one.look) : one.look } as Json;
    }),
  };
}
/** Whether anybody would notice. */
export const looksTheSame = (was: Page, is: Page, shelf: Shelf): boolean =>
  same(asSeen(was, shelf), asSeen(is, shelf));

/** What nobody would miss who sees the page: only what a photo shows, for people who can't, isn't read out any more. */
export const onlyUnread = (lost: Holds): boolean => lost.every(isAlt);

/** The page it would become, if all that is theirs is still on it, it can be shown, and somebody would notice. */
export function worth(
  page: Page,
  shelf: Shelf,
  ops: readonly Op[],
): { readonly page: Page; readonly unread?: true } | undefined {
  const after = applied(page, ops);
  const lost = lostBetween(page, after, shelf);
  return lost &&
    onlyUnread(lost) &&
    !emptied(page, after, shelf) &&
    isSound(page, after, shelf) &&
    !looksTheSame(page, after, shelf)
    ? { page: after, ...(lost.length ? { unread: true } : {}) }
    : undefined;
}
