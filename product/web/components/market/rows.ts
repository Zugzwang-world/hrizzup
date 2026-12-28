/**
 * How things lie in rows that all fill the width: a thing's share of its row, for a phone, a tablet and a laptop. Rows are cut where
 * their heights come out most alike, so there is never one thing left alone under a full row.
 */

/** What share of its row a thing takes, in per cent, and of how many gaps it gives up its part. */
export type Share = { width: number; gaps: number };

/** How wide a full row is, as a multiple of its height, and the most things that stand in one: more of them are too small to see. */
export const FULL = {
  phone: { wide: 1.3, most: 2 },
  tablet: { wide: 2.6, most: 4 },
  laptop: { wide: 3.7, most: 6 },
} as const;
export type Screen = keyof typeof FULL;

export function rows(
  ratios: readonly number[],
  { wide: full, most }: (typeof FULL)[Screen],
): Share[] {
  // best[n]: the least unevenness of the first n things in whole rows, and where the last of those rows begins
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= ratios.length; end += 1) {
    let found = { cost: Number.POSITIVE_INFINITY, from: end - 1 };
    let sum = 0;
    for (let from = end - 1; from >= Math.max(end - most, 0); from -= 1) {
      sum += ratios[from] ?? 0;
      const uneven = Math.log(sum / full);
      const cost = (best[from]?.cost ?? 0) + uneven * uneven;
      if (cost < found.cost) found = { cost, from };
      if (sum > full * 2.5) break;
    }
    best.push(found);
  }
  const shares: Share[] = [];
  for (let end = ratios.length; end > 0; ) {
    const from = best[end]?.from ?? 0;
    const row = ratios.slice(from, end);
    // A row with far too little in it keeps its height and leaves room, instead of growing huge.
    const sum = Math.max(
      row.reduce((all, one) => all + one, 0),
      full * 0.66,
    );
    shares.unshift(
      ...row.map((ratio) => ({
        width: (ratio / sum) * 100,
        gaps: ((row.length - 1) * ratio) / sum,
      })),
    );
    end = from;
  }
  return shares;
}
