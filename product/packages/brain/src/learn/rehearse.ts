import type { PageLike } from '../page.ts';
import { PANEL, type PanelPage } from '../panel/panel.ts';
import { SHELF } from '../panel/shelf.ts';
import type { Learnt } from '../pattern.ts';
import { choose, ideasOn, type Open, open } from '../suggest.ts';
import type { Idea } from '../types.ts';
import { apply } from './apply.ts';
import { digest, type StepLike } from './digest.ts';
import { atOnce } from './stretches.ts';
import { type WayKey, waysIn } from './ways.ts';

/**
 * Trying things out on the invented pages, never on a real one: which ways a pattern of ours makes, how
 * often each idea comes up, and the brake that keeps any of them from becoming the usual one.
 */
const SEEDS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;
/** How many ideas somebody sees at once. The numbers of 1.3, 6.1 and 6.2 count these. */
export const AT_ONCE = 4;
/** No way in more than 8 of 100 ideas (CHARTER.md, 6.2). */
export const MOST_SHARE = 0.08;

/** The panel's pages, each opened once: choosing from them again and again costs little then. */
let opened: readonly { panel: PanelPage; from: Open }[] | undefined;
export function stage(): readonly { panel: PanelPage; from: Open }[] {
  opened ??= PANEL.map((panel) => ({
    panel,
    from: open(panel.page, { shelf: SHELF, today: panel.today }),
  }));
  return opened;
}

/** The ways one of our ideas makes on a page, told by the page's digest as any other. */
export function waysMadeBy(ops: StepLike['ops'], page: PageLike): WayKey[] {
  const at = '2027-01-02T00:00:00Z';
  const { bands, things } = page as unknown as Record<'bands' | 'things', never>;
  const first: StepLike['ops'] = [
    { do: 'set', at: 'bands', to: bands },
    { do: 'set', at: 'things', to: things },
  ];
  const steps: StepLike[] = [
    { n: 1, by: { who: 'code', name: 'first' }, ops: first, at },
    { n: 2, by: { who: 'code', name: 'idea' }, ops, at },
  ];
  const after = apply(page, ops);
  const told = digest(after, { whole: after, off: [], steps, mine: 0, shelf: SHELF });
  return [...waysIn(told)].filter(([, by]) => by.has('idea')).map(([of]) => of);
}

/** Which ways each written pattern makes, told by carrying it out on every invented page it fits. */
let made: ReadonlyMap<string, readonly WayKey[]> | undefined;
export function waysOfBook(): ReadonlyMap<string, readonly WayKey[]> {
  if (made) return made;
  const all = new Map<string, Set<WayKey>>();
  for (const { panel, from } of stage()) {
    for (const { idea, ops } of ideasOn(from)) {
      const ways = all.get(idea.pattern) ?? new Set();
      for (const of of waysMadeBy(ops, panel.page)) ways.add(of);
      all.set(idea.pattern, ways);
    }
  }
  made = new Map([...all].map(([id, ways]) => [id, [...ways].sort()]));
  return made;
}

/** One invented page, one seed, and the ideas that came. */
export type Trial = { panel: PanelPage; seed: string; ideas: readonly Idea[] };

export function rehearse(learnt: Learnt, n = AT_ONCE): Trial[] {
  return stage().flatMap(({ panel, from }) =>
    SEEDS.map((seed) => ({ panel, seed, ideas: choose(from, undefined, n, { seed, learnt }) })),
  );
}

/**
 * The pages with something missing, tried with many more seeds: a need is met or not by chance of the
 * draw, and eight seeds measure it no closer than a few in a hundred of a hundred.
 */
const MANY_SEEDS = Array.from({ length: 64 }, (_, i) => String(i + 1));

export const rehearseNeedy = (learnt: Learnt, n = AT_ONCE): Trial[] =>
  atOnce(rehearsingNeedy(learnt, n));

export function* rehearsingNeedy(learnt: Learnt, n = AT_ONCE): Generator<void, Trial[]> {
  const trials: Trial[] = [];
  for (const { panel, from } of stage()) {
    if (panel.needs.length === 0) continue;
    for (const seed of MANY_SEEDS)
      trials.push({ panel, seed, ideas: choose(from, undefined, n, { seed, learnt }) });
    yield;
  }
  return trials;
}

/** How often each pattern comes up among the ideas seen at once, from 0 to 1. */
export function sharesIn(trials: readonly Trial[]): Map<string, number> {
  const all = trials.flatMap(({ ideas }) => ideas.slice(0, AT_ONCE));
  const counts = new Map<string, number>();
  for (const { pattern } of all) counts.set(pattern, (counts.get(pattern) ?? 0) + 1);
  return new Map([...counts].map(([id, count]) => [id, count / all.length]));
}

export const inHundredths = (value: number): number => Math.round(value * 100) / 100;

const ROUNDS = 12;

/** Turns down whatever would come up in more than 8 of 100 ideas, until nothing does. */
export function brake(learnt: Learnt): Learnt {
  let now = learnt;
  for (let round = 0; round < ROUNDS; round += 1) {
    const over = [...sharesIn(rehearse(now))].filter(([, share]) => share > MOST_SHARE);
    if (over.length === 0) break;
    const dose = { ...now.dose };
    for (const [id, share] of over)
      dose[id] = Math.max(0.01, inHundredths((dose[id] ?? 1) * (MOST_SHARE / share) ** 3));
    now = { ...now, dose };
  }
  return now;
}
