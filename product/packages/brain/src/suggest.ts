import { matches, stepsApart } from './card.ts';
import { chance, draw, hash } from './chance.ts';
import { Hands } from './hands.ts';
import { PATTERNS } from './knowledge/patterns.ts';
import type { Json, PageLike, ShelfLike } from './page.ts';
import { type Learnt, type Need, NOTHING_LEARNT, type Pattern } from './pattern.ts';
import { type Found, type Seen, see } from './see.ts';
import type { Idea, Taken, Taste } from './types.ts';
import type { ListName } from './words.ts';

export type Asked = {
  shelf?: ShelfLike;
  learnt?: Learnt;
  /** Changes what comes up; the same seed gives the same ideas. */
  seed?: string;
  /** Ideas already shown, so "four others" are others. */
  shown?: readonly string[];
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
  return true;
}

type Binding = ReadonlyMap<string, Found>;

/** Every way a pattern's needs are met on a page, at most `most`. */
function bindings(pattern: Pattern, seen: Seen, most: number): Binding[] {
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
          .filter((one) => ![...way.values()].includes(one))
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

type Chance = { idea: Idea; pattern: Pattern; weight: number };

function refused(pattern: Pattern, taste: Taste | undefined): boolean {
  if (taste?.never?.some((id) => id === pattern.id || id.startsWith(`${pattern.id}@`))) return true;
  return (Object.keys(taste?.no ?? {}) as ListName[]).some((list) =>
    (taste?.no[list] as readonly string[] | undefined)?.some((word) =>
      (pattern.on?.[list] as readonly string[] | undefined)?.includes(word),
    ),
  );
}

function chances(seen: Seen, taste: Taste | undefined, asked: Asked): Chance[] {
  const all: Chance[] = [];
  const shown = new Set(asked.shown);
  const life = { goes: [...seen.card.goes, ...(taste?.likes.goes ?? [])] };
  for (const pattern of book(asked.learnt)) {
    if (refused(pattern, taste)) continue;
    const suits = pattern.on ? matches(pattern.on, seen.card) : 0.5;
    const exact = pattern.when.reduce(
      (sum, need) => sum + 1 + (need.is?.length ?? 0) * 0.5 + (need.goes ? 0.5 : 0),
      0,
    );
    for (const way of bindings(pattern, seen, 3)) {
      const target = [...way.values()].find((one) => one.id) ?? [...way.values()][0];
      const id = `${pattern.id}@${target?.id ?? ''}`;
      if (shown.has(id)) continue;
      const on = {
        ...(target?.thing ? { thing: target.thing.id } : {}),
        ...(target?.band ? { band: target.band.id } : {}),
        ...(target?.list ? { list: target.list.id } : {}),
      };
      if (asked.about && !Object.values(on).includes(asked.about)) continue;
      const called = new Map([...way].map(([name, one]) => [name, one.called]));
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
        ...(pattern.asks
          ? { asks: { ...pattern.asks, ask: speak(pattern.asks.ask, called) } }
          : {}),
      };
      const weight = (asked.learnt?.dose[pattern.id] ?? 1) * (0.4 + suits) * (0.5 + 0.25 * exact);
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
  const [list, item] = id.split('/');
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
): Taken | null {
  const pattern = book(asked.learnt).find((one) => one.id === idea.pattern);
  if (!pattern || !Object.values(idea.bound).every((id) => isThere(page, id))) return null;
  const seed = `${idea.id}|${page.things.length}|${page.bands.length}|${JSON.stringify(value ?? null)}`;
  const hands = new Hands(page, idea.bound, value, seed, asked.shelf);
  try {
    for (const act of pattern.do) hands.do(act);
  } catch {
    return null;
  }
  return hands.ops.length > 0 ? { ops: hands.ops, says: idea.done } : null;
}

function possible(idea: Idea, page: PageLike, asked: Asked): boolean {
  const value = idea.asks ? (TRY[idea.asks.takes] ?? 'something') : undefined;
  return take(idea, page, value, asked) !== null;
}

function sameSpot(a: Idea, b: Idea): boolean {
  if (a.on.thing ?? b.on.thing) return a.on.thing === b.on.thing;
  return a.on.list !== undefined && a.on.list === b.on.list;
}

/**
 * The next ideas for a page, the first one first. First what a visitor needs, then what makes the page
 * more this person's, then what surprises; never two of a kind in a row, never two about the same
 * thing, and among four always one from a world far away. An empty list means: leave the page alone.
 */
export function suggest(page: PageLike, taste?: Taste, n = 4, asked: Asked = {}): Idea[] {
  const seen = see(page, asked.shelf);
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
    const wanted = stages[picked.length % stages.length] ?? [1, 2, 3];
    const wantsFar = n > 1 && picked.length % 4 === 3 && !picked.some((idea) => idea.far);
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
          weight * (stage < 0 ? 0.05 : 1 / (1 + 2 * stage)) * (wantsFar && !idea.far ? 0.02 : 1)
        );
      },
      next,
    );
    if (!chosen) break;
    left = left.filter((one) => one !== chosen);
    if (!possible(chosen.idea, page, asked)) continue;
    picked.push(chosen.idea);
  }
  return picked;
}
