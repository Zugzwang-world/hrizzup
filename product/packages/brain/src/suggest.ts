import { matches, stepsApart } from './card.ts';
import { chance, draw, hash } from './chance.ts';
import { Hands } from './hands.ts';
import { COMMON } from './knowledge/common.ts';
import { PATTERNS } from './knowledge/patterns.ts';
import type { Json, PageLike, ShelfLike } from './page.ts';
import { type Learnt, type Need, NOTHING_LEARNT, type Pattern } from './pattern.ts';
import { type Found, quote, type Seen, see } from './see.ts';
import { asToldOf, heard } from './taste.ts';
import type { Ask, Idea, Taken, Taste } from './types.ts';
import { liesAs, toPattern } from './ways.ts';
import type { ListName, Verb } from './words.ts';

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

/** One pattern with the other forms of it, each as a pattern of its own under the same name. */
function formsOf(pattern: Pattern): Pattern[] {
  const { or = [], asks: _, ...rest } = pattern;
  return [pattern, ...or.map((form) => ({ ...rest, ...form }))];
}

const learntBooks = new WeakMap<Learnt['ways'], readonly Pattern[]>();

/** What people found by themselves, as patterns: every form of every way. */
function learntBook({ ways }: Learnt): readonly Pattern[] {
  const known = learntBooks.get(ways);
  if (known) return known;
  const made = ways.flatMap((way) => {
    const pattern = toPattern(way);
    return pattern ? formsOf(pattern) : [];
  });
  learntBooks.set(ways, made);
  return made;
}

/** Everything the brain may draw on: what we wrote and what was learnt, without what was struck. */
export function book(learnt: Learnt = NOTHING_LEARNT): Pattern[] {
  const struck = new Set(learnt.struck);
  return [...PATTERNS, ...learntBook(learnt)].filter(({ id }) => !struck.has(id));
}

function holds(need: Need, one: Found): boolean {
  if (need.a === 'thing' ? !one.thing || one.sort === 'spot' : one.sort !== need.a) return false;
  if (need.word && !(one.word && need.word.includes(one.word))) return false;
  if (need.is?.some((trait) => !one.traits.has(trait))) return false;
  if (need.not?.some((trait) => one.traits.has(trait))) return false;
  if (need.goes && !need.goes.some((word) => one.card?.goes.includes(word))) return false;
  if (need.job && !need.job.some((word) => one.card?.job.includes(word))) return false;
  if (need.kind && !(one.card && need.kind.includes(one.card.kind))) return false;
  if (need.doing && !(one.card && need.doing.includes(one.card.doing))) return false;
  return true;
}

type Binding = ReadonlyMap<string, Found>;

/** What a need goes by in the rest of its pattern; nothing when it only says what mustn't be there. */
const nameOf = (need: Need): string[] => (need.none ? [] : [need.as ?? need.a]);

/** Nothing stands in twice, a line of a list goes with the list that was found before it, and what lies with a thing lies in its part. */
function belongs(one: Found, way: Binding, need: Need): boolean {
  const found = [...way.values()];
  if (found.includes(one)) return false;
  if (need.sharing && (!one.thing || one.thing.band !== way.get(need.sharing)?.thing?.band))
    return false;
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
          .filter((one) => belongs(one, way, need))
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

/** What the names in a pattern's lines stand for on this page. */
function calledOn(way: Binding, isLearnt: boolean): Map<string, string> {
  return new Map(
    [...way].flatMap(([name, one]): [string, string][] => [
      // A learnt way knows any thing only by its kind, so a list goes by the name its owner gave it.
      [name, isLearnt && one.thing && one.holds?.name ? `“${one.holds.name}”` : one.called],
      ...(isLearnt && one.band ? [[`${name}lies`, liesAs(one.band.way)] as [string, string]] : []),
      ...(one.list ? [[`${name}n`, String(one.list.items.length)] as [string, string]] : []),
      ...beside(name, one),
    ]),
  );
}

/** One idea a page has room for, before anything decides whether it comes up. */
type Moment = {
  pattern: Pattern;
  isLearnt: boolean;
  idea: Idea;
  /** Whether it can be carried out, once somebody has asked. */
  done?: Carried | null;
};

/** A page as the choosing sees it. Opened once, it can be chosen from many times: the exam does. */
export type Open = {
  readonly page: PageLike;
  readonly seen: Seen;
  readonly shelf: ShelfLike | undefined;
  readonly moments: WeakMap<Pattern, Moment[]>;
  /** What the page could be told with what was learnt, for the asks that have no taste of their own. */
  readonly chanced: WeakMap<Learnt, Chance[]>;
};

export function open(
  page: PageLike,
  asked: Pick<Asked, 'shelf' | 'today'> = {},
  taste?: Taste,
): Open {
  const seen = see(heard(page, taste?.never), asked.shelf, asked.today);
  return { page, seen, shelf: asked.shelf, moments: new WeakMap(), chanced: new WeakMap() };
}

/** Every way one pattern fits a page that is open, at most three. */
/** What a line of what was done may be, as long as: where a piece's name is still to come, all of it. */
const shorter = (line: string): string => (line.includes('{piece}') ? line : line.slice(0, 80));

function momentsOf(from: Open, pattern: Pattern, isLearnt: boolean): Moment[] {
  const known = from.moments.get(pattern);
  if (known) return known;
  const made = bindings(pattern, from.seen, 3).map((way): Moment => {
    const target =
      [...way.values()].find((one) => one.id && !one.id.startsWith('=')) ?? [...way.values()][0];
    const on = {
      ...(target?.thing ? { thing: target.thing.id } : {}),
      ...(target?.band ? { band: target.band.id } : {}),
      ...(target?.list ? { list: target.list.id } : {}),
    };
    const called = calledOn(way, isLearnt);
    const idea: Idea = {
      id: `${pattern.id}@${target?.id ?? ''}`,
      pattern: pattern.id,
      verb: pattern.verb,
      says: speak(pattern.says, called),
      why: speak(pattern.why, called),
      done: shorter(speak(pattern.done, called)),
      on,
      far: false,
      bound: Object.fromEntries([...way].map(([name, one]) => [name, one.id])),
      ...asksOf(pattern, called, target),
    };
    return { pattern, isLearnt, idea };
  });
  from.moments.set(pattern, made);
  return made;
}

type Chance = { moment: Moment; idea: Idea; pattern: Pattern; weight: number };

function chances(from: Open, taste: Taste | undefined, asked: Asked): Chance[] {
  const all: Chance[] = [];
  const shown = new Set(asked.shown);
  const learnt = asked.learnt ?? NOTHING_LEARNT;
  const card = asToldOf(from.seen.card, taste);
  const life = { goes: [...card.goes, ...(taste?.likes.goes ?? [])] };
  const isLearnt = new Set(learntBook(learnt));
  for (const pattern of book(learnt)) {
    if (refused(pattern, taste)) continue;
    const suits = pattern.on ? matches(pattern.on, card) : 0.5;
    const rare = 1 / (0.15 + (OFTEN.get(pattern.id) ?? 0.3));
    const weight = (learnt.dose[pattern.id] ?? 1) * (0.4 + suits) * rare;
    const far =
      pattern.far === true ||
      (Boolean(pattern.home?.length) && stepsApart({ goes: pattern.home }, life) >= 2);
    for (const moment of momentsOf(from, pattern, isLearnt.has(pattern))) {
      const { id, on } = moment.idea;
      if (shown.has(id) || taste?.never?.includes(id)) continue;
      if (asked.about && !Object.values(on).includes(asked.about)) continue;
      all.push({ moment, idea: { ...moment.idea, far }, pattern, weight });
    }
  }
  return all;
}

/** What to try with an answer that isn't there yet, only to see whether the idea can be carried out. */
const TRY: Readonly<Partial<Record<Ask['takes'], Json>>> = {
  list: ['one', 'two'],
  picture: 'f_aaaaaaaaaaaaaaaa',
  sound: 'f_aaaaaaaaaaaaaaaa',
  hours: { zone: 'UTC', week: [[['09:00', '17:00']]] },
  day: '2027-01-01',
};
export const answerFor = ({ asks }: Pick<Idea, 'asks'>): Json | undefined =>
  asks && (TRY[asks.takes] ?? 'something');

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

type Carried = Taken & { piece?: string };

function carryOut(
  pattern: Pattern,
  idea: Pick<Idea, 'id' | 'bound' | 'done'>,
  page: PageLike,
  value: Json | undefined,
  shelf: ShelfLike | undefined,
): Carried | null {
  if (!Object.values(idea.bound).every((id) => isThere(page, id))) return null;
  // The same answer given twice must still make two different lines, so what the page holds counts too.
  const holds = [page.things, page.bands, ...page.lists.map((list) => list.items)];
  const seed = `${idea.id}|${holds.map((one) => one.length).join('|')}|${JSON.stringify(value ?? null)}`;
  const hands = new Hands(page, idea.bound, value, seed, shelf);
  try {
    for (const act of pattern.do) hands.do(act);
  } catch {
    return null;
  }
  if (hands.ops.length === 0) return null;
  const piece = hands.chosen;
  const says = piece ? shorter(idea.done.replace('{piece}', `“${piece}”`)) : idea.done;
  return { ops: hands.ops, says, ...(piece ? { piece } : {}) };
}

/** Carries an idea out: the steps, ready to be put on the page, or null when the page has moved on. */
export function take(
  idea: Pick<Idea, 'id' | 'pattern' | 'bound' | 'done'>,
  page: PageLike,
  value?: Json,
  asked: Pick<Asked, 'shelf' | 'learnt'> = {},
): Carried | null {
  const forms = book(asked.learnt).filter((one) => one.id === idea.pattern);
  // Of several forms, the one that gave these names.
  const names = Object.keys(idea.bound).sort().join();
  const pattern =
    forms.length > 1
      ? forms.find((form) => names === form.when.flatMap(nameOf).sort().join())
      : forms[0];
  return pattern ? carryOut(pattern, idea, page, value, asked.shelf) : null;
}

/** The idea with the piece it would bring named in its line, or null when it can't be carried out. */
function possible({ moment, idea }: Chance, from: Open): Idea | null {
  if (moment.done === undefined) {
    moment.done = carryOut(moment.pattern, idea, from.page, answerFor(idea), from.shelf);
  }
  const { done } = moment;
  if (!done) return null;
  if (!done.piece) return idea;
  const named = (line: string) => line.replace('{piece}', `“${done.piece}”`);
  return { ...idea, says: named(idea.says), done: shorter(named(idea.done)) };
}

function sameSpot(a: Idea, b: Idea): boolean {
  if (a.on.thing ?? b.on.thing) return a.on.thing === b.on.thing;
  return a.on.list !== undefined && a.on.list === b.on.list;
}

/** Every idea the book has for a page, in the book's order: for reading it, never for showing it all. */
export function ideasFor(page: PageLike, asked: Asked = {}): Idea[] {
  return ideasOn(open(page, asked), asked).map(({ idea }) => idea);
}

/** The same, each with the steps that would carry it out. */
export function ideasOn(from: Open, asked: Asked = {}): { idea: Idea; ops: Taken['ops'] }[] {
  return chances(from, undefined, asked).flatMap((one) => {
    const idea = possible(one, from);
    return idea ? [{ idea, ops: one.moment.done?.ops ?? [] }] : [];
  });
}

/** Something they told us that a visitor can't find yet: their hours, a list, what they love. */
function owed(pattern: Pattern): boolean {
  return pattern.stage === 1 && pattern.when.some((need) => need.is?.includes('unseen'));
}

/** What four ideas should hold between them, as far as the page has it. */
type Wants = { asks: number; far: number };

/**
 * Whether the places left in a four can still give what is wanted. It looks ahead, because an idea taken
 * now can stand in the way of the only one from far away: it is about the same thing, or of its kind.
 */
function canEnd(
  wants: Wants,
  places: number,
  last: Verb | undefined,
  picked: readonly Chance[],
  left: readonly Chance[],
  isAble: (one: Chance) => boolean,
): boolean {
  if (wants.asks <= 0 && wants.far <= 0) return true;
  if (Math.max(wants.asks, wants.far) > places) return false;
  const next = left.some((one) => {
    const { idea, pattern, moment } = one;
    const asks = idea.asks ? 1 : 0;
    const far = idea.far ? 1 : 0;
    return (
      ((asks && wants.asks > 0) || (far && wants.far > 0)) &&
      idea.verb !== last &&
      !picked.some(
        (had) =>
          had.pattern.id === pattern.id ||
          sameSpot(had.idea, idea) ||
          (had.moment.isLearnt && moment.isLearnt),
      ) &&
      canEnd(
        { asks: wants.asks - asks, far: wants.far - far },
        places - 1,
        idea.verb,
        [...picked, one],
        left,
        isAble,
      ) &&
      isAble(one)
    );
  });
  // Or something else comes first, of whatever kind.
  return next || canEnd(wants, places - 1, undefined, picked, left, isAble);
}

/**
 * The next ideas for a page, the first one first. First what a visitor needs, then what makes the page
 * more this person's, then what surprises; never two of a kind in a row, never two about the same
 * thing. Of every four, where the page has them, two ask for something, one comes from a world far away
 * (two when pages have grown alike), and at most one was learnt, since its line is plainer. An empty list
 * means: leave the page alone.
 */
export function suggest(page: PageLike, taste?: Taste, n = 4, asked: Asked = {}): Idea[] {
  return choose(open(page, asked, taste), taste, n, asked);
}

export function choose(from: Open, taste?: Taste, n = 4, asked: Asked = {}): Idea[] {
  const { page } = from;
  const next = chance(asked.seed ?? hash(`${page.name}|${page.things.map((t) => t.id).join()}`));
  const reach = asked.learnt?.reach ?? 1;
  const isAble = (one: Chance) => possible(one, from) !== null;
  // Without a taste or anything shown already, the same page and version give the same chances each time.
  const plain = !taste && !asked.shown && !asked.about;
  const learnt = asked.learnt ?? NOTHING_LEARNT;
  let left = (plain ? from.chanced.get(learnt) : undefined) ?? chances(from, taste, asked);
  if (plain) from.chanced.set(learnt, left);
  const picked: Chance[] = [];
  /** How many different ideas are left that can be carried out and do this, as far as anybody counts. */
  const count = (most: number, does: (one: Chance) => unknown): number => {
    const found = new Set<string>();
    for (const one of left) {
      if (found.size >= most) break;
      if (does(one) && isAble(one)) found.add(one.pattern.id);
    }
    return found.size;
  };
  let has: Wants = { asks: 0, far: 0 };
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
    if (at === 0 && n > 1)
      has = { asks: count(2, ({ idea }) => idea.asks), far: count(reach, ({ idea }) => idea.far) };
    const wanted = stages[at % stages.length] ?? [1, 2, 3];
    const wants: Wants = {
      asks: has.asks - four.filter(({ idea }) => idea.asks).length,
      far: has.far - four.filter(({ idea }) => idea.far).length,
    };
    const wantsFar = n > 1 && wants.far >= 4 - at;
    const wantsAsk = n > 1 && wants.asks >= 4 - at;
    const last = picked.at(-1);
    const hasLearnt = four.some(({ moment }) => moment.isLearnt);
    const others = left.filter(
      ({ idea, moment }) =>
        idea.verb !== last?.idea.verb &&
        !picked.some((one) => one.idea.pattern === idea.pattern) &&
        !(hasLearnt && moment.isLearnt),
    );
    const elsewhere = others.filter(({ idea }) => !picked.some((one) => sameSpot(one.idea, idea)));
    const pool = elsewhere.length > 0 ? elsewhere : others;
    const weigh = ({ pattern, idea, weight }: Chance) => {
      const stage = wanted.indexOf(pattern.stage);
      return (
        weight *
        (stage < 0 ? 0.05 : 1 / (1 + 2 * stage)) *
        (at === 0 && owed(pattern) ? 8 : 1) *
        (wantsFar && !idea.far ? 0.02 : 1) *
        (wantsAsk && !idea.asks ? 0.02 : 1)
      );
    };
    let chosen = draw(pool, weigh, next);
    if (!chosen) break;
    if (n > 1 && isAble(chosen)) {
      const ends = (one: Chance) =>
        canEnd(
          { asks: wants.asks - (one.idea.asks ? 1 : 0), far: wants.far - (one.idea.far ? 1 : 0) },
          3 - at,
          one.idea.verb,
          [...picked, one],
          left,
          isAble,
        );
      if (!ends(chosen)) {
        const better = pool.filter((one) => isAble(one) && ends(one));
        chosen = draw(better, weigh, next) ?? chosen;
      }
    }
    const taken = chosen;
    left = left.filter((one) => one !== taken);
    const idea = possible(taken, from);
    if (idea) picked.push({ ...taken, idea });
  }
  return picked.map(({ idea }) => ({ ...idea }));
}
