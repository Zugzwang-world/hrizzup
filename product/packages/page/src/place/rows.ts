/** What a laptop's row of photographs holds, in widths of a height: across the page, and from edge to edge. */
const ROW = { page: 3.6, window: 4.6 } as const;
/** What the last row may be short of that and still be drawn as wide as the others. */
const NEARLY = 2.4;

/** Whether photographs of these ratios fill their rows in a `strip`, the last one too: nothing is left open at its end. */
export function fillsRows(ratios: readonly number[], edge: 'page' | 'window' = 'page'): boolean {
  let row = 0;
  for (const ratio of ratios) row = row > 0 && row + ratio > ROW[edge] ? ratio : row + ratio;
  return row >= NEARLY;
}
