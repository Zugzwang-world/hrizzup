import type { Band, Landing } from '@hrizzup/page';

/**
 * Where something would land if it were let go here. Pure numbers in, one landing and one line out, so it can be tested without a
 * screen, and asked sixty times a second: the boxes are measured once, when the thing is lifted.
 */
export type Box = { x: number; y: number; w: number; h: number };
export type MeasuredThing = { id: string; box: Box };
export type MeasuredBand = {
  id: string;
  way: Band['way'];
  /** The band with its air. */
  box: Box;
  /** What stands in it, without the thing in the hand. */
  things: readonly MeasuredThing[];
};
export type Spot = { where: Landing; line: Box; band: string | null };

/** The share of a thing's side that means "beside it", and the narrowest thing that has such a side. */
const SIDE = 0.22;
const NARROW = 150;
/** Half a line's thickness. */
const THIN = 2.5;

const right = (box: Box) => box.x + box.w;
const under = (box: Box) => box.y + box.h;

const flat = (x: number, y: number, w: number): Box => ({ x, y: y - THIN, w, h: THIN * 2 });
const upright = (x: number, y: number, h: number): Box => ({ x: x - THIN, y, w: THIN * 2, h });

/** How far a point is from a box: nothing when it is inside. */
function away(box: Box, x: number, y: number): number {
  const dx = Math.max(box.x - x, 0, x - right(box));
  const dy = Math.max(box.y - y, 0, y - under(box));
  return Math.hypot(dx, dy);
}

const overlaps = (a: Box, b: Box) => a.y < under(b) - 4 && b.y < under(a) - 4;

export function spotAt(
  bands: readonly MeasuredBand[],
  room: string,
  x: number,
  y: number,
): Spot | null {
  const first = bands[0];
  const last = bands[bands.length - 1];
  if (!first || !last) return null;

  if (y < first.box.y) return between(null, first, room);
  if (y > under(last.box)) return between(last, null, room);
  const at = bands.findIndex((band) => y <= under(band.box));
  const band = bands[at];
  if (!band) return null;

  const { things } = band;
  if (things.length === 0) {
    return {
      where: { band: band.id, after: null },
      line: flat(band.box.x + 16, band.box.y + band.box.h / 2, Math.max(band.box.w - 32, 0)),
      band: band.id,
    };
  }
  const top = Math.min(...things.map((thing) => thing.box.y));
  const bottom = Math.max(...things.map((thing) => under(thing.box)));

  // The outer half of a band's air is the seam to the next one: a band of its own there.
  if (y < band.box.y + (top - band.box.y) / 2) return between(bands[at - 1] ?? null, band, room);
  if (y > bottom + (under(band.box) - bottom) / 2)
    return between(band, bands[at + 1] ?? null, room);

  if (band.way === 'free') {
    const top = things[things.length - 1];
    return {
      where: { band: band.id, after: top?.id ?? null },
      line: band.box,
      band: band.id,
    };
  }

  let near = things[0] as MeasuredThing;
  for (const thing of things) {
    if (away(thing.box, x, y) < away(near.box, x, y)) near = thing;
  }
  const { box } = near;
  const inOrder = things.findIndex((thing) => thing.id === near.id);
  const rows = band.way === 'side' || band.way === 'grid' || band.way === 'strip';
  const beside = rows && things.some((one) => one.id !== near.id && overlaps(one.box, box));
  const inside = y > box.y && y < under(box);
  const share = (x - box.x) / Math.max(box.w, 1);

  // Things already stand in rows here: left half or right half. Otherwise only the outer edge means beside.
  const side = band.way === 'full' ? 0 : beside && (band.way !== 'side' || !inside) ? 0.5 : SIDE;
  if (side && (box.w >= NARROW || beside) && (inside || beside)) {
    const on = share < side ? 'left' : share > 1 - side ? 'right' : null;
    if (on) {
      const gap = neighbour(things, near, on);
      const edge = on === 'left' ? box.x : right(box);
      const other = gap ? (on === 'left' ? right(gap.box) : gap.box.x) : null;
      const line = other !== null ? (edge + other) / 2 : on === 'left' ? edge - 8 : edge + 8;
      return {
        where: { beside: near.id, on },
        line: upright(clamp(line, band.box.x + 3, right(band.box) - 3), box.y, box.h),
        band: band.id,
      };
    }
  }

  const before = y < box.y + box.h / 2;
  const above = before ? things[inOrder - 1] : near;
  const below = before ? near : things[inOrder + 1];
  // The line lies in the middle between the two, when they stand under each other; otherwise at the thing's own edge.
  const joined = above && below && under(above.box) <= below.box.y + 4;
  const line =
    joined && overlapsAcross(above.box, below.box)
      ? (under(above.box) + below.box.y) / 2
      : before
        ? box.y - 8
        : under(box) + 8;
  return {
    where: { band: band.id, after: above?.id ?? null },
    line: flat(box.x, line, box.w),
    band: band.id,
  };
}

const clamp = (value: number, least: number, most: number) =>
  Math.min(Math.max(value, least), most);

const overlapsAcross = (a: Box, b: Box) => a.x < right(b) && b.x < right(a);

/** The thing right beside another, in its row. */
function neighbour(
  things: readonly MeasuredThing[],
  of: MeasuredThing,
  on: 'left' | 'right',
): MeasuredThing | undefined {
  return things
    .filter(
      (one) =>
        one.id !== of.id &&
        overlaps(one.box, of.box) &&
        (on === 'left' ? right(one.box) <= of.box.x + 4 : one.box.x >= right(of.box) - 4),
    )
    .sort((a, b) => (on === 'left' ? b.box.x - a.box.x : a.box.x - b.box.x))[0];
}

function between(above: MeasuredBand | null, below: MeasuredBand | null, room: string): Spot {
  const one = (above ?? below) as MeasuredBand;
  const y = above ? under(above.box) : one.box.y;
  return {
    where: { below: above?.id ?? null, room },
    line: flat(one.box.x, y, one.box.w),
    band: null,
  };
}
