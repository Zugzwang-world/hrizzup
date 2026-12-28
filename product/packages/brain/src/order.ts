import { apart, stepsApart } from './card.ts';
import type { PageLike, ShelfLike } from './page.ts';
import { see } from './see.ts';
import type { Card } from './types.ts';
import { stepsBetweenMoods } from './words.ts';

function nearestMood(a: Card, b: Card): number {
  const steps = a.mood.flatMap((x) => b.mood.map((y) => stepsBetweenMoods(x, y)));
  return steps.length ? Math.min(...steps) : 1;
}

/**
 * The order things stand in on a shelf. With a page open, what goes with it comes first: what does a
 * job the page doesn't do yet, close to its life and mood. Without one, each next thing is the one that
 * differs most from those before it, so the first screen shows how wide the shelf is. Never the most
 * liked: nothing here knows that.
 */
export function order<T extends Card>(list: readonly T[], page?: PageLike, shelf?: ShelfLike): T[] {
  if (page) {
    const seen = see(page, shelf);
    const there = new Set(seen.things.map((thing) => thing.is));
    const kinds = new Set([...seen.cards.values()].map((card) => card.kind));
    const cost = (card: T) =>
      (card.job.some((job) => !seen.card.job.includes(job)) ? 0 : 2) +
      Math.min(3, stepsApart(card, seen.card)) +
      0.5 * nearestMood(card, seen.card) +
      (kinds.has(card.kind) ? 1 : 0) +
      (there.has(card.id) ? 6 : 0);
    return [...list]
      .map((card, i) => ({ card, i, cost: cost(card) }))
      .sort((a, b) => a.cost - b.cost || a.i - b.i)
      .map(({ card }) => card);
  }
  const left = [...list];
  const out: T[] = [];
  // How near each one left stands to anything already out; the farthest goes next.
  const nearest = left.map(() => Number.POSITIVE_INFINITY);
  while (left.length > 0) {
    let at = 0;
    for (let i = 1; i < left.length; i += 1) if ((nearest[i] ?? 0) > (nearest[at] ?? 0)) at = i;
    const [one] = left.splice(at, 1);
    nearest.splice(at, 1);
    if (!one) break;
    out.push(one);
    left.forEach((card, i) => {
      nearest[i] = Math.min(nearest[i] ?? 1, apart(card, one));
    });
  }
  return out;
}

/** What goes well with one thing: close in life and mood, another kind of thing, another job. */
export function near<T extends Card>(card: Card, from: readonly T[], n = 6): T[] {
  return [...from]
    .filter((one) => one.id !== card.id)
    .map((one, i) => ({
      one,
      i,
      cost:
        Math.min(3, stepsApart(card, one)) +
        0.7 * nearestMood(card, one) +
        (one.kind === card.kind ? 1.5 : 0) +
        (one.job.some((job) => !card.job.includes(job)) ? 0 : 1),
    }))
    .sort((a, b) => a.cost - b.cost || a.i - b.i)
    .slice(0, n)
    .map(({ one }) => one);
}
