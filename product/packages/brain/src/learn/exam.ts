import type { PageLike } from '../page.ts';
import { NEEDS } from '../panel/needs.ts';
import { SHELF } from '../panel/shelf.ts';
import { type Learnt, NOTHING_LEARNT } from '../pattern.ts';
import { fits } from '../pick.ts';
import { answerFor, ideasOn, take } from '../suggest.ts';
import type { Idea } from '../types.ts';
import { apply } from './apply.ts';
import { digest } from './digest.ts';
import { between, placeOf } from './people.ts';
import {
  AT_ONCE,
  MOST_SHARE,
  rehearse,
  rehearseNeedy,
  rehearsingNeedy,
  sharesIn,
  stage,
  type Trial,
} from './rehearse.ts';
import { atOnce } from './stretches.ts';

/**
 * The exam every new version sits before it goes live (CHARTER.md, 5.4). It is held on invented pages
 * and can't be learnt: nothing here is ever changed by what people do. Each line it answers is one
 * reason to keep the old version.
 */

/** How many ideas somebody sees who asks for four others once: what a page needs should be among them. */
const LOOKED_AT = 8;
/**
 * What a version may keep of what the written book alone reaches, in each of the three things measured.
 * What a page is missing is measured on many more draws than the rest, so it is the one that can be told
 * more closely, and a version that keeps nine tenths of it keeps what it has to.
 */
export const ENOUGH = { needs: 0.9, patterns: 0.95, apart: 0.95 } as const;

/** No line of ours says one of these: what is best, what one ought to do, what others do. */
export const NEVER_SAID =
  /\b(best|perfect|ideal|top|should|must|better|beautiful|popular|trending|everybody|everyone|most people|other people|people like you)\b/i;

/** The page after one idea, or null when that can't be done. */
function pageAfter(idea: Idea, page: PageLike, learnt: Learnt): PageLike | null {
  const taken = take(idea, page, answerFor(idea), { shelf: SHELF, learnt });
  if (!taken) return null;
  try {
    return apply(page, taken.ops);
  } catch {
    return null;
  }
}

const brokenOn = (page: PageLike): number => fits(page, undefined, SHELF).broken.length;

/** Parts nobody gave a title that hold nothing: a page keeps none after somebody drags the last thing out. */
const emptyOn = (page: PageLike): number =>
  page.bands.filter((band) => !band.title && !page.things.some((one) => one.band === band.id))
    .length;

/**
 * How many needs of the panel are met: for each page and seed, a need counts when the page has what was
 * missing once any of the ideas that came is carried out, whatever the idea is called.
 */
export function needsMet(
  visits: readonly Trial[],
  learnt: Learnt,
  carried = new Map<string, PageLike | null>(),
): number {
  let met = 0;
  for (const { panel, ideas } of visits) {
    const pages = ideas.map((idea) => afterIdea(carried, panel, idea, learnt));
    for (const need of panel.needs) {
      const meets = NEEDS[need];
      if (meets && pages.some((page) => page && meets(panel.page, page))) met += 1;
    }
  }
  return met;
}

/** The page after one idea, carried out once however often the same idea comes up on it. */
function afterIdea(
  carried: Map<string, PageLike | null>,
  panel: Trial['panel'],
  idea: Idea,
  learnt: Learnt,
): PageLike | null {
  const once = `${panel.id} ${idea.id} ${Object.keys(idea.bound)}`;
  const known = carried.get(once);
  if (known !== undefined) return known;
  const made = pageAfter(idea, panel.page, learnt);
  carried.set(once, made);
  return made;
}

/** What a version reaches: needs seen to, different patterns shown, how unlike the pages are afterwards. */
export function reachedBy(
  trials: readonly Trial[],
  learnt: Learnt,
  visits: readonly Trial[] = rehearseNeedy(learnt, LOOKED_AT),
  carried = new Map<string, PageLike | null>(),
) {
  const needs = needsMet(visits, learnt, carried);
  const patterns = new Set(
    trials.flatMap(({ ideas }) => ideas.slice(0, AT_ONCE).map((idea) => idea.pattern)),
  ).size;
  const bySeed = new Map<string, ReturnType<typeof placeOf>[]>();
  for (const { panel, seed, ideas } of trials) {
    let { page } = panel;
    for (const idea of ideas.slice(0, AT_ONCE)) page = pageAfter(idea, page, learnt) ?? page;
    const place = placeOf(digest(page, { whole: page, off: [], steps: [], mine: 0, shelf: SHELF }));
    bySeed.set(seed, [...(bySeed.get(seed) ?? []), place]);
  }
  let sum = 0;
  let pairs = 0;
  for (const places of bySeed.values()) {
    for (const [i, one] of places.entries()) {
      for (const other of places.slice(i + 1)) {
        sum += between(one, other);
        pairs += 1;
      }
    }
  }
  return { needs, patterns, apart: pairs ? sum / pairs : 0 };
}

export type Reached = ReturnType<typeof reachedBy>;
/** What the written book alone reaches with nothing struck: it stays the same until its code changes. */
const alone = new Map<1 | 2, Reached>();
function* writtenReaches({ reach, struck }: Learnt): Generator<void, Reached> {
  const known = struck.length === 0 ? alone.get(reach) : undefined;
  if (known) return known;
  const book: Learnt = { ...NOTHING_LEARNT, reach, struck };
  const visits = yield* rehearsingNeedy(book, LOOKED_AT);
  const reached = reachedBy(rehearse(book, LOOKED_AT), book, visits);
  yield;
  if (struck.length === 0) alone.set(reach, reached);
  return reached;
}

/** What the exam said of a version that is only our written book, with so much struck and so far reached. */
const plainly = new Map<string, string[]>();

/** Why this version may not go live. Empty when it may. */
export const exam = (
  learnt: Learnt,
  trials?: readonly Trial[],
  visits?: readonly Trial[],
): string[] => atOnce(examining(learnt, trials, visits));

export function* examining(
  learnt: Learnt,
  trials?: readonly Trial[],
  visits?: readonly Trial[],
): Generator<void, string[]> {
  // The exam is fixed and the invented pages are always the same: the written book is asked once.
  const isPlain =
    !trials && !visits && learnt.ways.length === 0 && Object.keys(learnt.dose).length === 0;
  const key = `${learnt.reach} ${[...learnt.struck].sort().join()}`;
  const known = isPlain ? plainly.get(key) : undefined;
  if (known) return [...known];
  const seen = trials ?? rehearse(learnt, LOOKED_AT);
  yield;
  const looked = visits ?? (yield* rehearsingNeedy(learnt, LOOKED_AT));
  // Beside the written book as far as this version reaches: reaching further is a rule, not a fault.
  const written = yield* writtenReaches(learnt);
  const said = examine(learnt, seen, looked, written);
  if (isPlain) plainly.set(key, said);
  return [...said];
}

function examine(
  learnt: Learnt,
  trials: readonly Trial[],
  visits: readonly Trial[],
  written: Reached,
): string[] {
  const why = new Set<string>();
  const struck = new Set(learnt.struck);
  const hasFar = new Map(
    stage().map(({ panel, from }) => [
      panel.id,
      ideasOn(from, { learnt }).some(({ idea }) => idea.far),
    ]),
  );
  let shown = 0;
  let asking = 0;
  // The same idea comes up on the same page with several seeds: once carried out is enough.
  const tried = new Set<string>();
  const carried = new Map<string, PageLike | null>();
  const broken = new Map(stage().map(({ panel }) => [panel.id, brokenOn(panel.page)]));
  const empty = new Map(stage().map(({ panel }) => [panel.id, emptyOn(panel.page)]));
  for (const { panel, ideas } of trials) {
    const four = ideas.slice(0, AT_ONCE);
    shown += four.length;
    asking += four.filter((idea) => idea.asks).length;
    if (hasFar.get(panel.id) && !four.some((idea) => idea.far))
      why.add('Four ideas came with none from far away, where there is one.');
    ideas.forEach((idea, i) => {
      // What stands in “…” is a name somebody gave: theirs, or an element's.
      const lines = [idea.says, idea.why, idea.done, idea.asks?.ask, idea.asks?.tells]
        .join(' ')
        .replace(/“[^”]*”/g, '');
      if (/[{}]/.test(lines)) why.add(`A line has a gap: ${idea.pattern}.`);
      if (NEVER_SAID.test(lines))
        why.add(`A line says what no line of ours says: ${idea.pattern}.`);
      if (struck.has(idea.pattern)) why.add(`Something struck came up: ${idea.pattern}.`);
      if (i > 0 && ideas[i - 1]?.verb === idea.verb)
        why.add(`Two ideas in a row do the same kind of thing: ${idea.pattern}.`);
      const once = `${panel.id} ${idea.id} ${Object.keys(idea.bound)}`;
      if (tried.has(once)) return;
      tried.add(once);
      const after = afterIdea(carried, panel, idea, learnt);
      if (!after || brokenOn(after) > (broken.get(panel.id) ?? 0))
        why.add(`An idea can’t be carried out, or breaks a page: ${idea.pattern}.`);
      else if (emptyOn(after) > (empty.get(panel.id) ?? 0))
        why.add(`An idea leaves a part of the page empty: ${idea.pattern}.`);
    });
  }
  for (const line of tooOften(sharesIn(trials))) why.add(line);
  if (asking * 2 < shown) why.add('Fewer than half of the ideas ask for something.');

  for (const line of reachesLess(reachedBy(trials, learnt, visits, carried), written))
    why.add(line);
  return [...why];
}

/** What comes up in more than 8 of 100 ideas. */
export function tooOften(shares: ReadonlyMap<string, number>): string[] {
  return [...shares].flatMap(([id, share]) =>
    share > MOST_SHARE ? [`It comes up in more than 8 of 100 ideas: ${id}.`] : [],
  );
}

/** Where a version reaches less than the written book alone, by more than it may. */
export function reachesLess(now: Reached, written: Reached): string[] {
  const why: string[] = [];
  if (now.needs < ENOUGH.needs * written.needs)
    why.push('It sees to fewer needs than our written book alone.');
  if (now.patterns < ENOUGH.patterns * written.patterns)
    why.push('It shows fewer different ideas than our written book alone.');
  if (now.apart < ENOUGH.apart * written.apart)
    why.push('Pages end up closer together than with our written book alone.');
  return why;
}
