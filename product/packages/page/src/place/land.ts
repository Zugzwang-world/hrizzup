import type { Band, Json, Op, Page, Thing } from '../types.ts';
import { thingsOf } from './reading.ts';

/** Where a thing comes down. */
export type Landing =
  /** Into a band, after a thing of it, or first with `null`. */
  | { band: string; after: string | null }
  /** Beside a thing: they lie side by side from then on. */
  | { beside: string; on: 'left' | 'right' }
  /** Into a new band of its own, after a band, or on top with `null`. */
  | { below: string | null; room: string };

/** No more than this many beside each other. */
export const BESIDE_MOST = 4;

const last = <T>(list: readonly T[]): T | undefined => list[list.length - 1];

/**
 * The steps that bring a thing (already on the page, or new) to a place. `ids` gives new band ids: nothing here makes one up, so
 * the same call gives the same steps. An empty band that a thing leaves behind goes with it, unless somebody gave it a title.
 *
 * Order matters in one list for the whole page: a band's things need not stand together there, but `after` always names a thing of
 * the same band, so reading order inside a band is what the list says.
 */
export function land(page: Page, thing: Thing, where: Landing, ids: () => string): Op[] {
  const isNew = !page.things.some((one) => one.id === thing.id);
  const from = page.bands.find((band) => band.id === thing.band);
  const ops: Op[] = [];

  /** Puts the thing into a band, after another (`null`: before all others), whether it is new or already here. */
  const put = (band: string, after: string | null, loose = false) => {
    const { at: box, ...rest } = thing;
    if (isNew) {
      ops.push({
        do: 'add',
        in: 'things',
        one: { ...(loose ? thing : rest), band } as { id: string },
        after,
      });
      return;
    }
    if (thing.band !== band) {
      ops.push({ do: 'set', at: `things/${thing.id}/band`, to: band });
      // What it was in its old band (how many columns, where it lay) means nothing in the new one.
      if (thing.span) ops.push({ do: 'cut', at: `things/${thing.id}/span` });
      if (box && !loose) ops.push({ do: 'cut', at: `things/${thing.id}/at` });
    }
    // Into a loose band it comes with the place it was given there.
    if (box && loose) {
      ops.push({ do: 'set', at: `things/${thing.id}/at`, to: box as unknown as Json });
    }
    if (after === thing.id) return;
    ops.push({ do: 'move', in: 'things', id: thing.id, after });
  };

  const leaves = (to: string) => {
    if (isNew || !from || from.id === to || from.title) return;
    const others = thingsOf(page, from.id).filter((one) => one.id !== thing.id);
    if (others.length === 0) ops.push({ do: 'drop', in: 'bands', id: from.id });
  };

  if ('band' in where) {
    const band = page.bands.find((one) => one.id === where.band);
    if (!band) return [];
    if (where.after === thing.id && band.way !== 'free') return [];
    if (!isNew && from?.id === band.id && band.way !== 'free') {
      const order = thingsOf(page, band.id);
      const at = order.findIndex((one) => one.id === thing.id);
      if ((order[at - 1]?.id ?? null) === where.after) return [];
    }
    put(band.id, where.after, band.way === 'free');
    leaves(band.id);
    return ops;
  }

  if ('below' in where) {
    // Alone in its band and dropped right above or below it: nothing would change.
    if (!isNew && from && thingsOf(page, from.id).length === 1 && from.room === where.room) {
      const at = page.bands.findIndex((band) => band.id === from.id);
      const above = last(page.bands.slice(0, at).filter((band) => band.room === where.room));
      if (where.below === from.id || where.below === (above?.id ?? null)) return [];
    }
    const id = ids();
    const band: Band = { id, room: where.room, way: 'one' };
    ops.push({
      do: 'add',
      in: 'bands',
      one: band as unknown as { id: string },
      after: where.below,
    });
    put(id, null);
    leaves(id);
    return ops;
  }

  const target = page.things.find((one) => one.id === where.beside);
  const band = page.bands.find((one) => one.id === target?.band);
  if (!target || !band || target.id === thing.id || band.way === 'free') return [];
  const order = thingsOf(page, band.id).filter((one) => one.id !== thing.id);
  const at = order.findIndex((one) => one.id === target.id);
  const before = where.on === 'left' ? (order[at - 1]?.id ?? null) : target.id;

  // It already lies beside others: one more joins the row.
  if (band.way === 'side' || band.way === 'grid' || band.way === 'strip') {
    put(band.id, before);
    if (band.way === 'side') {
      const wide = Math.min(Math.max(order.length + 1, 2), BESIDE_MOST);
      if (order.length + 1 <= BESIDE_MOST && wide !== (band.wide ?? 2)) {
        ops.push({ do: 'set', at: `bands/${band.id}/wide`, to: wide });
      }
    }
    leaves(band.id);
    return ops;
  }

  // It has the room of one of two from now on, however wide it was.
  const narrow: Op[] = target.span ? [{ do: 'cut', at: `things/${target.id}/span` }] : [];

  // Alone in its band: the band itself turns.
  if (order.length === 1) {
    ops.push({ do: 'set', at: `bands/${band.id}/way`, to: 'side' });
    if (band.wide) ops.push({ do: 'cut', at: `bands/${band.id}/wide` });
    ops.push(...narrow);
    put(band.id, before);
    leaves(band.id);
    return ops;
  }

  // In the middle of others: the two get a band of their own, and what stood below them follows in another.
  const row = ids();
  const above = order.slice(0, at);
  const below = order.slice(at + 1);
  const ground: { [key: string]: Json } = band.ground
    ? { ground: band.ground as unknown as Json }
    : {};
  let after: string | null = band.id;
  if (above.length === 0) {
    // Nothing stays above: the row stands before the band, which keeps what was below.
    const place = page.bands.findIndex((one) => one.id === band.id);
    after = last(page.bands.slice(0, place).filter((one) => one.room === band.room))?.id ?? null;
  }
  ops.push({
    do: 'add',
    in: 'bands',
    one: { id: row, room: band.room, way: 'side', ...ground } as { id: string },
    after,
  });
  ops.push({ do: 'set', at: `things/${target.id}/band`, to: row }, ...narrow);
  if (above.length > 0 && below.length > 0) {
    const rest = ids();
    const { title: _title, ...same } = band;
    ops.push({ do: 'add', in: 'bands', one: { ...same, id: rest } as { id: string }, after: row });
    for (const one of below) ops.push({ do: 'set', at: `things/${one.id}/band`, to: rest });
  }
  put(row, where.on === 'left' ? null : target.id);
  leaves(row);
  return ops;
}
