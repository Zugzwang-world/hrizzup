import { same } from './json.ts';
import type { Json, Op, Page } from './types.ts';

/**
 * The ops that turn one page into another, in an order that always works: a chosen first page, an older version brought back, a whole
 * page remixed. What is the same already is left alone.
 */
export function become(from: Page, to: Page): Op[] {
  const ops: Op[] = [];
  const set = (at: keyof Page, value: unknown) => ops.push({ do: 'set', at, to: value as Json });
  if (!same([from.rooms, from.bands, from.things], [to.rooms, to.bands, to.things])) {
    // Emptied from the inside out and filled from the outside in, so nothing ever stands without its place.
    set('things', []);
    set('bands', []);
    set('rooms', to.rooms);
    set('bands', to.bands);
    set('things', to.things);
  }
  for (const key of ['kind', 'name', 'line', 'facts', 'lists', 'look', 'open'] as const) {
    if (!same(from[key], to[key])) set(key, to[key]);
  }
  if (to.gift === undefined) {
    if (from.gift !== undefined) ops.push({ do: 'cut', at: 'gift' });
  } else if (!same(from.gift, to.gift)) set('gift', to.gift);
  return ops;
}
