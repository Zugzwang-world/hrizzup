import { apart, type Card, cardFor, cardOfThing, isAbout, see, stepsApart } from '@hrizzup/brain';
import { chance, nameOf } from '@hrizzup/letters';
import { type FileFacts, isEmpty, isWordy } from '@hrizzup/page';
import { type Card as ShelfCard, sortOf, takes } from '@hrizzup/shelf';
import { shapesOf } from './desk.ts';
import { holds, theirs, worth } from './holds.ts';
import type { At, Holds, Idea } from './ideas/idea.ts';
import { FOR_ONE_LINE, LINES } from './ideas/lines.ts';
import { PART_IDEAS } from './ideas/parts.ts';
import { type Role, roleOf, SITES, type Site } from './ideas/sites.ts';
import { THING_IDEAS } from './ideas/things.ts';
import { together } from './moves.ts';
import type { Band, Op, Page, Thing } from './page.ts';
import { recordAt, type Shelf, stays } from './record.ts';
import type { SaidMove } from './vocabulary.ts';

/** One of four: a small picture to tap, and what the tap does. */
export type Concept = {
  /** To hand back in `shown`, so that nobody sees one twice. */
  readonly id: string;
  /** Three to six words. */
  readonly label: string;
  readonly why: string;
  /** What it looks like. Four beside each other are four different kinds. */
  readonly kind: string;
  /** The element it becomes, if it becomes one. */
  readonly is?: string;
  readonly ops: readonly Op[];
  /** The line in the history. */
  readonly says: string;
  /** What to look at afterwards. */
  readonly on?: string;
  /** Only the whole page shows what it does. */
  readonly seen?: 'page';
  /** What a photo shows, for people who can't see it, isn't read out there any more. To be said beside it. */
  readonly unread?: true;
};

export type FourAs = {
  readonly seed?: string;
  /** Ids they have seen. */
  readonly shown?: readonly string[];
  readonly files?: Readonly<Record<string, FileFacts>>;
  readonly n?: number;
};

type Cards = { readonly cards: readonly ShelfCard[] };

/** Our own words for what something looks like, and the brain's, brought together: a paper is a paper, whoever says so. */
const LIKE: Readonly<Record<string, string>> = {
  'sign or title': 'sign',
  'wall or shelf': 'wall',
  background: 'ground',
  'toy or game': 'object',
};

/**
 * Four other ways for a thing, a part of the page or the whole page to be. They differ in what they are, how they lie and how
 * they feel, never only in colour. Everything the thing held comes along: words, photos, links and lists, or it isn't offered.
 *
 * `shelf` has the records that are loaded. Elements whose record isn't there yet are left out (`wants` says which to load).
 */
export function four(page: Page, shelf: Shelf & Cards, what: string, as: FourAs = {}): Concept[] {
  const n = as.n ?? 4;
  const seed = as.seed ?? `${what}|${as.shown?.length ?? 0}`;
  if (what === 'page') return sites(page, shelf, seed, n, as);
  const band = page.bands.find((one) => one.id === what);
  if (band) return partWays(page, shelf, band, seed, n, as);
  const thing = page.things.find((one) => one.id === what);
  return thing ? thingWays(page, shelf, thing, seed, n, as) : [];
}

/** The elements worth loading for `four`, the likeliest first. */
export function wants(page: Page, shelf: Shelf & Cards, what: string, as: FourAs = {}): string[] {
  const thing = page.things.find((one) => one.id === what);
  const at = thing && atOf(page, shelf, thing, as);
  return at
    ? ranked(at, shelf, as.seed ?? what, new Set(as.shown)).map(({ card }) => card.key)
    : [];
}

const roll = (seed: string) => {
  const from = Number.parseInt(nameOf(seed).slice(1, 8), 36);
  let n = 0;
  return () => chance(n++, 7, from);
};
/** The same list in an order drawn by weight. */
function drawn<T>(all: readonly T[], weight: (one: T) => number, next: () => number): T[] {
  return all
    .map((one) => ({ one, at: next() ** (1 / Math.max(1e-6, weight(one))) }))
    .sort((a, b) => b.at - a.at)
    .map(({ one }) => one);
}

// ---------------------------------------------------------------- one thing

function atOf(page: Page, shelf: Shelf, thing: Thing, { files = {} }: FourAs): At | undefined {
  const band = page.bands.find((one) => one.id === thing.band);
  const record = recordAt(shelf, thing.is, thing.ver);
  if (!band || !record) return undefined;
  const bits = holds(page, record, thing.fill);
  const pictures = bits.filter((bit) => bit.sort === 'picture').map((bit) => bit.value);
  const list = page.lists.find((one) =>
    bits.some((bit) => bit.sort === 'list' && bit.value === one.id),
  );
  const held: Holds = {
    words: bits.filter((bit) => bit.sort === 'words').map((bit) => bit.value),
    pictures: pictures.length,
    links: bits.filter((bit) => bit.sort === 'link').length,
    ...(pictures[0] ? { picture: pictures[0] } : {}),
    ...(list
      ? {
          list: {
            id: list.id,
            pictures: list.items.filter((one) => one.picture).length,
            days: list.items.filter((one) => one.when).length,
          },
        }
      : {}),
  };
  return {
    page,
    thing,
    band,
    alone: page.things.filter((one) => one.band === band.id).length === 1,
    holds: held,
    photos: photosOf(page, shelf, files).filter((one) => !pictures.includes(one)),
    files,
  };
}

/** The photos on a page that may lie behind something: not what was cut out or drawn. */
export function photosOf(page: Page, shelf: Shelf, files: FourAs['files']): string[] {
  const found = theirs(page, shelf).flatMap(({ sort, value }) => {
    if (sort === 'picture') return [value];
    const list = sort === 'list' ? page.lists.find((one) => one.id === value) : undefined;
    return list?.items.flatMap((one) => one.picture ?? []) ?? [];
  });
  return [...new Set(found)].filter((id) => (files?.[id]?.sort ?? 'picture') === 'picture');
}

type Able = { card: ShelfCard; about: Card };
/** The elements that could hold this, the likeliest first: unlike what it is now, close to the page's life. */
function ranked(at: At, shelf: Shelf & Cards, seed: string, shown: ReadonlySet<string>): Able[] {
  const { page, thing, holds } = at;
  const list = page.lists.find((one) => one.id === holds.list?.id);
  // what needs somebody's bread is only right for bread, unless they bring photos of their own
  const said = [
    ...holds.words,
    ...(list ? [list.name, ...list.items.map((one) => one.name)] : []),
    ...(page.facts.for ?? []),
    page.line,
  ];
  const pictured = list
    ? holds.list?.pictures === list.items.length
    : holds.pictures > 0 && !holds.words.length;
  const now = cardOfThing(thing, shelf as never);
  const life = see(page, shelf as never).card;
  const oneLine = !list && holds.pictures === 0 && holds.links < 2;
  const pours = list
    ? ['list']
    : holds.pictures > 1
      ? ['pictures', 'list']
      : holds.pictures === 1
        ? ['picture', 'pictures', 'list']
        : holds.links > 1
          ? ['links', 'list']
          : ['list'];
  const items = list?.items ?? [];
  const sort = list && sortOf(list);
  const has = (field: 'price' | 'when' | 'note' | 'picture') =>
    items.filter((one) => one[field]).length * 2 >= Math.max(1, items.length);
  /** A price list without its prices is another list. Known once the record is there. */
  const carries = (card: ShelfCard): number => {
    const { recipes } = recordAt(shelf, card.key, card.version) ?? {};
    // a sentence is no song, and no price list
    const named = card.lists?.length && card.lists.every((one) => one.sorts?.length);
    if (!list)
      return named && pours.at(-1) === 'list' && card.pours.length === card.lists?.length ? 0.1 : 1;
    if (!recipes) return 1;
    const best = recipes
      .filter((one) => {
        const got = one.takes === 'list' && takes(items, one, sort);
        // a list of twenty where only eight are shown has lost twelve
        return got !== false && got.ok && got.left === 0;
      })
      .map((one) => {
        const shows = JSON.stringify(one.map ?? {});
        const lost = (['price', 'when', 'note'] as const).filter(
          (field) => has(field) && !shows.includes(`"${field}"`),
        ).length;
        return 0.15 ** lost * (shows.includes('"picture"') && !has('picture') ? 0.4 : 1);
      });
    return Math.max(0, ...best);
  };
  const able = shelf.cards
    .filter(
      (card) =>
        !card.waits &&
        card.key !== thing.is &&
        !shown.has(card.key) &&
        card.pours.some((one) => pours.includes(one.split(':')[0] ?? '')) &&
        (pictured || isAbout(card.bound, said)),
    )
    .flatMap((card): Able[] => {
      const about = cardFor(card.key);
      return about ? [{ card, about }] : [];
    });
  return drawn(
    able,
    ({ card, about }) =>
      (0.05 + apart(now, about)) ** 2 *
      2 ** -Math.min(3, about.goes.length ? stepsApart(about, life) : 1) *
      (oneLine && !FOR_ONE_LINE.has(card.key) ? 0.02 : 1) *
      carries(card),
    roll(seed),
  );
}

function thingWays(
  page: Page,
  shelf: Shelf & Cards,
  thing: Thing,
  seed: string,
  n: number,
  as: FourAs,
): Concept[] {
  const at = atOf(page, shelf, thing, as);
  if (!at) return [];
  const shown = new Set(as.shown);
  const next = roll(`${seed}+`);
  const elements = stays(thing.is) ? [] : ranked(at, shelf, seed, shown);
  const plain = drawn(
    THING_IDEAS.filter((one) => !shown.has(one.id)),
    ({ id }) => (id.startsWith('any/') ? 0.4 : 1),
    next,
  );
  const found: (Concept & { about?: Card })[] = [];
  const tryPlain = () => {
    for (;;) {
      const idea = plain.shift();
      if (!idea) return false;
      const one = made(page, shelf, idea, at, seed);
      if (one && !found.some((other) => alike(one, other))) return found.push(one) > 0;
    }
  };
  const tryElement = () => {
    for (;;) {
      const one = elements.shift();
      if (!one) return false;
      const concept = become(page, shelf, thing, one.card, seed, as.files);
      if (concept && !found.some((other) => alike({ ...concept, about: one.about }, other)))
        return found.push({ ...concept, about: one.about }) > 0;
    }
  };
  // two or three that are something else altogether, and one or two that stay plain
  for (const element of [true, false, true, true, false, false, true, false]) {
    if (found.length >= n) break;
    if (element ? !tryElement() : !tryPlain()) if (element) tryPlain();
  }
  while (found.length < n && (tryElement() || tryPlain()));
  return found.slice(0, n).map(({ about: _, ...one }) => one);
}

/** Two that would look like one idea twice. */
const alike = (a: Concept & { about?: Card }, b: Concept & { about?: Card }): boolean =>
  a.kind === b.kind ||
  (a.about !== undefined && b.about !== undefined && apart(a.about, b.about) < 0.25);

const SEED = (seed: string, id: string) => `${seed}/${id}`;

/** A thing as an element of the shelf, if everything it holds finds a place there. */
function become(
  page: Page,
  shelf: Shelf,
  thing: Thing,
  card: ShelfCard,
  seed: string,
  files: FourAs['files'],
): Concept | undefined {
  if (!recordAt(shelf, card.key, card.version)) return undefined;
  const answer = together(page, shelf, [{ do: 'swap', on: thing.id, what: card.key }], {
    by: 'code',
    seed: SEED(seed, card.key),
    shapes: shapesOf(files),
  });
  const after = answer.ok ? worth(page, shelf, answer.ops) : undefined;
  const now = after?.page.things.find((one) => one.id === thing.id);
  if (!answer.ok || !after || !now || isEmpty(after.page, now, shelf as never)) return undefined;
  const kind = card.kind ?? 'object';
  return {
    id: card.key,
    label: LINES[card.key] ?? card.name,
    why: card.says,
    kind: LIKE[kind] ?? kind,
    is: card.key,
    ops: answer.ops,
    says: answer.says,
    on: thing.id,
    ...(after.unread ? { unread: true } : {}),
  };
}

function made<Where extends Pick<At, 'files'>>(
  page: Page,
  shelf: Shelf,
  idea: Idea<Where>,
  at: Where,
  seed: string,
): Concept | undefined {
  const all = idea.to(at);
  if (!all?.length) return undefined;
  const answer = together(page, shelf, all, {
    by: 'code',
    seed: SEED(seed, idea.id),
    shapes: shapesOf(at.files),
    says: `Tried it: ${idea.label.charAt(0).toLowerCase()}${idea.label.slice(1)}`,
  });
  const after = answer.ok ? worth(page, shelf, answer.ops) : undefined;
  if (!answer.ok || !after) return undefined;
  return {
    id: idea.id,
    label: idea.label,
    why: idea.why,
    kind: idea.like,
    ops: answer.ops,
    says: answer.says,
    ...(answer.on ? { on: answer.on } : {}),
    ...(idea.seen ? { seen: idea.seen } : {}),
    ...(after.unread ? { unread: true } : {}),
  };
}

// ---------------------------------------------------------------- a part of the page

function partWays(
  page: Page,
  shelf: Shelf,
  band: Band,
  seed: string,
  n: number,
  as: FourAs,
): Concept[] {
  const things = page.things.filter((one) => one.band === band.id);
  const here = JSON.stringify(things);
  const at = {
    page,
    band,
    things,
    photos: photosOf(page, shelf, as.files).filter((id) => !here.includes(id)),
    files: as.files ?? {},
  };
  const found: Concept[] = [];
  const left = drawn(
    PART_IDEAS.filter((one) => !as.shown?.includes(one.id)),
    () => 1,
    roll(seed),
  );
  for (const again of [false, true]) {
    for (const idea of left) {
      if (found.length >= n) return found;
      if (found.some((one) => one.id === idea.id)) continue;
      if (!again && found.some((one) => one.kind === idea.like)) continue;
      const one = made(page, shelf, idea, at, seed);
      if (one) found.push(one);
    }
  }
  return found;
}

// ---------------------------------------------------------------- the whole page

/** What a page looks like, in numbers, to tell two apart: never its colours. */
export function figure(page: Page): number[] {
  const bands = page.bands.filter((one) => !one.hidden && !one.room);
  const share = (is: (band: Band) => boolean) =>
    bands.length ? bands.filter(is).length / bands.length : 0;
  const { look } = page;
  const title = page.things.find((one) => one.is === 'own/title');
  const size = (title?.look as { size?: string } | null)?.size ?? 'normal';
  const faces = { serif: 0, news: 0.1, typewriter: 0.35, mono: 0.5, slab: 0.6, round: 0.8 };
  return [
    share((one) => one.way === 'one' || one.way === 'list'),
    share((one) => one.way === 'side' || one.way === 'grid'),
    share((one) => one.way === 'strip'),
    share((one) => one.way === 'full'),
    share((one) => one.way === 'free'),
    share((one) => one.air === 'far') - share((one) => one.air === 'close'),
    share((one) => one.edge === 'window'),
    ['small', 'normal', 'big', 'huge'].indexOf(size) / 3,
    look.light === 'night' ? 1.5 : 0,
    look.dials.messy / 100,
    look.dials.loud / 100,
    look.ground.sort === 'plain' ? 0 : 0.6,
    (faces as Record<string, number>)[look.text] ?? 1,
  ];
}
/** How far apart two pages look, 0 for the same. */
export const difference = (a: Page, b: Page): number => {
  const [x, y] = [figure(a), figure(b)];
  return Math.sqrt(x.reduce((sum, one, i) => sum + (one - (y[i] ?? 0)) ** 2, 0));
};

function sites(page: Page, shelf: Shelf, seed: string, n: number, as: FourAs): Concept[] {
  const next = roll(seed);
  const able = SITES.filter((site) => !as.shown?.includes(site.id)).flatMap((site) => {
    const all = movesFor(page, site, next);
    const how = {
      by: 'code' as const,
      seed: SEED(seed, site.id),
      shapes: shapesOf(as.files),
      says: `Made it ${site.label.charAt(0).toLowerCase()}${site.label.slice(1)}`,
    };
    let answer = together(page, shelf, all, how);
    // a very large page: its parts and its look come first, what each single thing looks like stays
    if (!answer.ok)
      answer = together(
        page,
        shelf,
        all.filter((one) => one.do !== 'look' || !one.on),
        how,
      );
    const after = answer.ok ? worth(page, shelf, answer.ops) : undefined;
    if (!answer.ok || !after) return [];
    const { id, label, why } = site;
    const concept: Concept = {
      ...{ id, label, why, kind: id, ops: answer.ops, says: answer.says },
      ...(after.unread ? { unread: true } : {}),
    };
    return [{ concept, page: after.page }];
  });
  // the four that are furthest from the page as it is and from each other
  const chosen: typeof able = [];
  while (chosen.length < n && able.length) {
    const far = able.map(
      (one) =>
        Math.min(
          difference(page, one.page),
          ...chosen.map((other) => difference(other.page, one.page)),
        ) + (chosen.length ? 0 : next()),
    );
    const at = far.indexOf(Math.max(...far));
    chosen.push(...able.splice(at, 1));
  }
  return chosen.map((one) => one.concept);
}

function movesFor(page: Page, site: Site, next: () => number): SaidMove[] {
  const one = <T>(from: readonly T[]): T => from[Math.floor(next() * from.length)] as T;
  const look: Record<string, unknown> = Object.fromEntries(
    Object.entries(site.look).map(([name, from]) => [name, one(from as readonly unknown[])]),
  );
  // a photo they laid under it all, or under a part, is theirs and stays
  if (page.look.ground.file) delete look.ground;
  const out: SaidMove[] = [
    { do: 'look', ...look },
    // a kind of site says how light it is; the hour of somebody's clock stays theirs
    {
      do: 'light',
      // as its colours were made, wherever the dial was
      night: 50,
      ...site.light,
      ...(site.light.to || page.look.light === 'hour' ? {} : { to: 'day' }),
    },
  ];
  const within = (band: Band) => page.things.filter((thing) => thing.band === band.id);
  const bands = page.bands.filter((band) => !band.hidden);
  const role = new Map(bands.map((band) => [band.id, roleOf(page, band, within(band))]));
  const gathered = new Set<string>();
  const { together: all } = site;
  if (all) {
    // what has words of its own above it stays a part of its own
    const loose = bands.filter(
      (band) =>
        !band.room &&
        !band.title &&
        !band.ground?.file &&
        role.get(band.id) !== 'hello' &&
        within(band).length,
    );
    const things = loose
      .flatMap(within)
      .filter((thing) => !thing.hidden)
      .slice(0, all.most);
    const [first] = loose;
    if (first && things.length > 2) {
      out.push({ do: 'band', on: first.id, with: things.map((thing) => thing.id), ...all.part });
      for (const band of loose) gathered.add(band.id);
    }
  }
  let n = 0;
  for (const band of bands) {
    if (gathered.has(band.id)) continue;
    const is = role.get(band.id) as Role;
    const rule = site.parts[is] ?? site.parts.all;
    if (!rule) continue;
    const part = typeof rule === 'function' ? rule(n++) : rule;
    // columns need something to put in them
    const few = within(band).length < 2 && (part.way === 'side' || part.way === 'grid');
    const { wide, edge, ground = band.ground ? 'none' : undefined, ...rest } = part;
    // photos may run out of the window, words may not
    const reads = within(band).some(isWordy) && part.way !== 'full';
    out.push({
      do: 'band',
      on: band.id,
      ...rest,
      ...(edge ? { edge: reads ? ('page' as const) : edge } : {}),
      ...(few ? { way: 'one' as const } : wide ? { wide } : {}),
      ...(ground && !band.ground?.file ? { ground } : {}),
    });
  }
  if (site.order) {
    const rank = (band: Band) => {
      const at = site.order?.indexOf(role.get(band.id) as Role) ?? -1;
      return role.get(band.id) === 'hello' ? -1 : at < 0 ? 99 : at;
    };
    const front = bands.filter((band) => !band.room && !gathered.has(band.id));
    const sorted = [...front].sort((a, b) => rank(a) - rank(b));
    if (sorted.some((band, i) => band !== front[i]))
      for (const band of sorted.slice(1)) out.push({ do: 'band', on: band.id, where: 'last' });
  }
  for (const thing of page.things) {
    const look = site.things?.[thing.is];
    if (look && !thing.hidden) out.push({ do: 'look', on: thing.id, set: look });
  }
  return out;
}
