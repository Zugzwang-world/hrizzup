import type { PageLike } from '../page.ts';
import { SHELF } from '../panel/shelf.ts';
import { type Learnt, NOTHING_LEARNT } from '../pattern.ts';
import { fits } from '../pick.ts';
import { answerFor, ideasOn, take } from '../suggest.ts';
import type { Idea } from '../types.ts';
import { apply } from './apply.ts';
import { digest } from './digest.ts';
import { between, placeOf } from './people.ts';
import { AT_ONCE, MOST_SHARE, rehearse, sharesIn, stage, type Trial } from './rehearse.ts';

/**
 * The exam every new version sits before it goes live (CHARTER.md, 5.4). It is held on invented pages
 * and can't be learnt: nothing here is ever changed by what people do. Each line it answers is one
 * reason to keep the old version.
 */

/** How many ideas somebody sees who asks for four others once: what a page needs should be among them. */
const LOOKED_AT = 8;
/** What a version may lose beside the written book alone. Never beside the last one, or it could slide. */
const ENOUGH = 0.95;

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

/** What a version reaches: needs seen to, different patterns shown, how unlike the pages are afterwards. */
export function reachedBy(trials: readonly Trial[], learnt: Learnt) {
  const needs = trials.reduce(
    (sum, { panel, ideas }) =>
      sum + panel.needs.filter((need) => ideas.some((idea) => idea.pattern === need)).length,
    0,
  );
  const patterns = new Set(
    trials.flatMap(({ ideas }) => ideas.slice(0, AT_ONCE).map((idea) => idea.pattern)),
  ).size;
  const bySeed = new Map<string, ReturnType<typeof placeOf>[]>();
  for (const { panel, seed, ideas } of trials) {
    let { page } = panel;
    for (const idea of ideas.slice(0, AT_ONCE)) page = pageAfter(idea, page, learnt) ?? page;
    const place = placeOf(digest(page, { whole: page, steps: [], mine: 0, shelf: SHELF }));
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

type Reached = ReturnType<typeof reachedBy>;
/** What the written book alone reaches with nothing struck: it stays the same until its code changes. */
const alone = new Map<1 | 2, Reached>();
function writtenReaches({ reach, struck }: Learnt): Reached {
  const known = struck.length === 0 ? alone.get(reach) : undefined;
  if (known) return known;
  const book: Learnt = { ...NOTHING_LEARNT, reach, struck };
  const reached = reachedBy(rehearse(book, LOOKED_AT), book);
  if (struck.length === 0) alone.set(reach, reached);
  return reached;
}

/** Why this version may not go live. Empty when it may. */
export function exam(learnt: Learnt, trials = rehearse(learnt, LOOKED_AT)): string[] {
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
  const broken = new Map(stage().map(({ panel }) => [panel.id, brokenOn(panel.page)]));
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
      const after = pageAfter(idea, panel.page, learnt);
      if (!after || brokenOn(after) > (broken.get(panel.id) ?? 0))
        why.add(`An idea can’t be carried out, or breaks a page: ${idea.pattern}.`);
    });
  }
  for (const [id, share] of sharesIn(trials))
    if (share > MOST_SHARE) why.add(`It comes up in more than 8 of 100 ideas: ${id}.`);
  if (asking * 2 < shown) why.add('Fewer than half of the ideas ask for something.');

  // Beside the written book as far as this version reaches: reaching further is a rule, not a fault.
  const written = writtenReaches(learnt);
  const now = reachedBy(trials, learnt);
  if (now.needs < ENOUGH * written.needs)
    why.add('It sees to fewer needs than our written book alone.');
  if (now.patterns < ENOUGH * written.patterns)
    why.add('It shows fewer different ideas than our written book alone.');
  if (now.apart < ENOUGH * written.apart)
    why.add('Pages end up closer together than with our written book alone.');
  return [...why];
}
