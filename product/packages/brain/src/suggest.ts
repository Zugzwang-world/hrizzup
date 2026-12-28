import { matches, stepsApart } from './card.ts';
import { chance, draw, hash } from './chance.ts';
import { Hands } from './hands.ts';
import { COMMON } from './knowledge/common.ts';
import { PATTERNS } from './knowledge/patterns.ts';
import type { Json, PageLike, ShelfLike } from './page.ts';
import { type Learnt, type Need, NOTHING_LEARNT, type Pattern } from './pattern.ts';
import { type Found, quote, type Seen, see } from './see.ts';
import type { Idea, Taken, Taste } from './types.ts';
import type { ListName } from './words.ts';

export type Asked = {
  shelf?: ShelfLike;
  learnt?: Learnt;
  /** Changes what comes up; the same seed gives the same ideas. */
  seed?: string;
  /** Ideas already shown, so "four others" are others. */
  shown?: readonly string[];
  /** What day it is where the page's owner is ('2027-01-31'), so that a date can have passed. */
  today?: string;
  /** Only ideas for this thing or band. */
  about?: string;
};

/** Everything the brain may draw on: what we wrote and what was learnt, without what was struck. */
export function book(learnt: Learnt = NOTHING_LEARNT): Pattern[] {
  const struck = new Set(learnt.struck);
  return [...PATTERNS, ...learnt.patterns].filter(
    (pattern) => !struck.has(pattern.id) && (pattern.state ?? 'on') === 'on',
  );
}

function holds(need: Need, one: Found): boolean {
  if (one.sort !== need.a) return false;
  if (need.is?.some((trait) => !one.traits.has(trait))) return false;
  if (need.not?.some((trait) => one.traits.has(trait))) return false;
  if (need.goes && !need.goes.some((word) => one.card?.goes.includes(word))) return false;
  if (need.job && !need.job.some((word) => one.card?.job.includes(word))) return false;
  if (need.kind && !(one.card && need.kind.includes(one.card.kind))) return false;
  if (need.doing && !(one.card && need.doing.includes(one.card.doing))) return false;
  return true;
}

type Binding = ReadonlyMap<string, Found>;

/** Nothing stands in twice, and a line of a list goes with the list that was found before it. */
function belongs(one: Found, way: Binding): boolean {
  const found = [...way.values()];
  if (found.includes(one)) return false;
  const lists = found.filter((other) => other.sort === 'list');
  return (
    one.sort !== 'item' || !lists.length || lists.some(({ id }) => one.id.startsWith(`${id}/`))
  );
}

/** Every way a pattern's needs are met on a page, at most `most`. */
export function bindings(pattern: Pattern, seen: Seen, most: number): Binding[] {
  let ways: Map<string, Found>[] = [new Map()];
  for (const need of pattern.when) {
    const able = seen.found.filter((one) => holds(need, one));
    if (need.none) {
      if (able.length > 0) return [];
      continue;
    }
    const name = need.as ?? need.a;
    ways = ways
      .flatMap((way) =>
        able
          .filter((one) => belongs(one, way))
          .slice(0, most)
          .map((one) => new Map([...way, [name, one]])),
      )
      .slice(0, most * 2);
    if (ways.length === 0) return [];
  }
  return ways.slice(0, most);
}

/** Puts the page's own words where a line leaves room for them: “{list}” becomes the list's name. */
export function speak(line: string, called: ReadonlyMap<string, string>): string {
  const said = line.replace(/\{([a-z]+)\}/g, (all, name: string) => called.get(name) ?? all);
  return said.charAt(0).toUpperCase() + said.slice(1);
}

/** What a line of a list has beside its name, for the ideas that say it. */
function beside(name: string, one: Found): [string, string][] {
  const item = one.list?.items.find(({ id }) => one.id.endsWith(`/${id}`));
  if (one.sort !== 'item' || !item) return [];
  const { price = 'that much', note = '', count = '' } = item;
  return [
    [`${name}price`, price],
    [`${name}note`, quote(note, 60)],
    [`${name}count`, String(count)],
  ];
}

/**
 * On how many of our invented pages each move could be made, from 0 to 1: a digit a move, in the book's
 * order. What suits almost any page says little about this one, so it comes up less.
 */
const OFTEN: ReadonlyMap<string, number> = new Map(
  PATTERNS.map((pattern, i) => [pattern.id, Number(COMMON[i] ?? 3) / 9]),
);

type Chance = { idea: Idea; pattern: Pattern; weight: number };

function refused(pattern: Pattern, taste: Taste | undefined): boolean {
  // "Never" to one idea is "never" to its kind, except where an element itself was asking.
  const kind = pattern.when.some((need) => need.a === 'spot') ? pattern.id : `${pattern.id}@`;
  if (taste?.never?.some((id) => id === pattern.id || (kind !== pattern.id && id.startsWith(kind))))
    return true;
  return (Object.keys(taste?.no ?? {}) as ListName[]).some((list) =>
    (taste?.no[list] as readonly string[] | undefined)?.some((word) =>
      (pattern.on?.[list] as readonly string[] | undefined)?.includes(word),
    ),
  );
}

/** What an idea asks: the move's own question, or the one an element asks its owner. */
function asksOf(
  pattern: Pattern,
  called: ReadonlyMap<string, string>,
  on: Found | undefined,
): Pick<Idea, 'asks'> {
  if (!pattern.asks) return {};
  if (!on?.spot) return { asks: { ...pattern.asks, ask: speak(pattern.asks.ask, called) } };
  const { ask, takes, tells } = on.spot;
  return { asks: { ask, takes, tells } };
}

function chances(seen: Seen, taste: Taste | undefined, asked: Asked): Chance[] {
  const all: Chance[] = [];
  const shown = new Set(asked.shown);
  const life = { goes: [...seen.card.goes, ...(taste?.likes.goes ?? [])] };
  for (const pattern of book(asked.learnt)) {
    if (refused(pattern, taste)) continue;
    const suits = pattern.on ? matches(pattern.on, seen.card) : 0.5;
    const rare = 1 / (0.15 + (OFTEN.get(pattern.id) ?? 0.3));
    for (const way of bindings(pattern, seen, 3)) {
      const target =
        [...way.values()].find((one) => one.id && !one.id.startsWith('=')) ?? [...way.values()][0];
      const id = `${pattern.id}@${target?.id ?? ''}`;
      if (shown.has(id) || taste?.never?.includes(id)) continue;
      const on = {
        ...(target?.thing ? { thing: target.thing.id } : {}),
        ...(target?.band ? { band: target.band.id } : {}),
        ...(target?.list ? { list: target.list.id } : {}),
      };
      if (asked.about && !Object.values(on).includes(asked.about)) continue;
      const called = new Map(
        [...way].flatMap(([name, one]): [string, string][] => [
          [name, one.called],
          ...(one.list ? [[`${name}n`, String(one.list.items.length)] as [string, string]] : []),
          ...beside(name, one),
        ]),
      );
      const idea: Idea = {
        id,
        pattern: pattern.id,
        verb: pattern.verb,
        says: speak(pattern.says, called),
        why: speak(pattern.why, called),
        done: speak(pattern.done, called).slice(0, 80),
        on,
        far: Boolean(pattern.home?.length) && stepsApart({ goes: pattern.home }, life) >= 2,
        bound: Object.fromEntries([...way].map(([name, one]) => [name, one.id])),
        ...asksOf(pattern, called, target),
      };
      const weight = (asked.learnt?.dose[pattern.id] ?? 1) * (0.4 + suits) * rare;
      all.push({ idea, pattern, weight });
    }
  }
  return all;
}

/** What to try with an answer that isn't there yet, only to see whether the idea can be carried out. */
const TRY: Readonly<Record<string, Json>> = {
  list: ['one', 'two'],
  picture: 'f_aaaaaaaaaaaaaaaa',
  hours: { zone: 'UTC', week: [[['09:00', '17:00']]] },
  day: '2027-01-01',
};

/** True while what an idea was about is still on the page ('' stands for a fact, which has no id). */
function isThere(page: PageLike, id: string): boolean {
  const { facts } = page;
  if (id.startsWith('=')) {
    const said = [...(facts.loves ?? []), ...(facts.for ?? []), page.gift?.to];
    return said.includes(id.slice(1));
  }
  if (facts.links?.some((one) => one.id === id)) return true;
  const [list, item] = id.split('/');
  if (item && list?.startsWith('t_')) return page.things.some((one) => one.id === list);
  if (item) {
    return page.lists.some((one) => one.id === list && one.items.some((row) => row.id === item));
  }
  return (
    id === '' ||
    [page.things, page.bands, page.lists, page.rooms].some((all) =>
      all.some((one) => one.id === id),
    )
  );
}

/** Carries an idea out: the steps, ready to be put on the page, or null when the page has moved on. */
export function take(
  idea: Pick<Idea, 'id' | 'pattern' | 'bound' | 'done'>,
  page: PageLike,
  value?: Json,
  asked: Pick<Asked, 'shelf' | 'learnt'> = {},
): (Taken & { piece?: string }) | null {
  const pattern = book(asked.learnt).find((one) => one.id === idea.pattern);
  if (!pattern || !Object.values(idea.bound).every((id) => isThere(page, id))) return null;
  const seed = `${idea.id}|${page.things.length}|${page.bands.length}|${JSON.stringify(value ?? null)}`;
  const hands = new Hands(page, idea.bound, value, seed, asked.shelf);
  try {
    for (const act of pattern.do) hands.do(act);
  } catch {
    return null;
  }
  if (hands.ops.length === 0) return null;
  return { ops: hands.ops, says: idea.done, ...(hands.chosen ? { piece: hands.chosen } : {}) };
}

/** The idea with the piece it would bring named in its line, or null when it can't be carried out. */
function possible(idea: Idea, page: PageLike, asked: Asked): Idea | null {
  const value = idea.asks ? (TRY[idea.asks.takes] ?? 'something') : undefined;
  const taken = take(idea, page, value, asked);
  if (!taken) return null;
  return taken.piece ? { ...idea, says: idea.says.replace('{piece}', `“${taken.piece}”`) } : idea;
}

function sameSpot(a: Idea, b: Idea): boolean {
  if (a.on.thing ?? b.on.thing) return a.on.thing === b.on.thing;
  return a.on.list !== undefined && a.on.list === b.on.list;
}

/** Every idea the book has for a page, in the book's order: for reading it, never for showing it all. */
export function ideasFor(page: PageLike, asked: Asked = {}): Idea[] {
  return chances(see(page, asked.shelf, asked.today), undefined, asked).flatMap(
    ({ idea }) => possible(idea, page, asked) ?? [],
  );
}

/** Something they told us that a visitor can't find yet: their hours, a list, what they love. */
function owed(pattern: Pattern): boolean {
  return pattern.stage === 1 && pattern.when.some((need) => need.is?.includes('unseen'));
}

/**
 * The next ideas for a page, the first one first. First what a visitor needs, then what makes the page
 * more this person's, then what surprises; never two of a kind in a row, never two about the same
 * thing. Of every four two ask for something, and one comes from a world far away, where the page has
 * them. An empty list means: leave the page alone.
 */
export function suggest(page: PageLike, taste?: Taste, n = 4, asked: Asked = {}): Idea[] {
  const seen = see(page, asked.shelf, asked.today);
  const next = chance(asked.seed ?? hash(`${page.name}|${page.things.map((t) => t.id).join()}`));
  let left = chances(seen, taste, asked);
  const picked: Idea[] = [];
  // Which kind of idea comes when: one alone is the most useful one; of four, one is a surprise.
  const stages =
    n === 1
      ? [[1, 2, 3]]
      : [
          [1, 2],
          [2, 3],
          [3, 2],
          [2, 3, 1],
        ];
  while (picked.length < n && left.length > 0) {
    const at = picked.length % 4;
    const four = picked.slice(picked.length - at);
    const wanted = stages[at % stages.length] ?? [1, 2, 3];
    const wantsFar = n > 1 && at === 3 && !four.some((idea) => idea.far);
    const wantsAsk = n > 1 && four.filter((idea) => idea.asks).length + (4 - at) <= 2;
    const last = picked.at(-1);
    const others = left.filter(
      ({ idea }) => idea.verb !== last?.verb && !picked.some((one) => one.pattern === idea.pattern),
    );
    const elsewhere = others.filter(({ idea }) => !picked.some((one) => sameSpot(one, idea)));
    const pool = elsewhere.length > 0 ? elsewhere : others;
    const chosen = draw(
      pool,
      ({ pattern, idea, weight }) => {
        const stage = wanted.indexOf(pattern.stage);
        return (
          weight *
          (stage < 0 ? 0.05 : 1 / (1 + 2 * stage)) *
          (at === 0 && owed(pattern) ? 8 : 1) *
          (wantsFar && !idea.far ? 0.02 : 1) *
          (wantsAsk && !idea.asks ? 0.02 : 1)
        );
      },
      next,
    );
    if (!chosen) break;
    left = left.filter((one) => one !== chosen);
    const idea = possible(chosen.idea, page, asked);
    if (idea) picked.push(idea);
  }
  return picked;
}
