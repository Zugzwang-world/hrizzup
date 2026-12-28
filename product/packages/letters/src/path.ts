/** Reading the outlines: small-letter SVG path data, every number counted from the point before. A capital M is a place on the sheet. */
export type Point = readonly [number, number];
export type Stroke = {
  readonly how: 'm' | 'l' | 'q' | 'c' | 'z';
  /** Whole positions, the end point last. */
  readonly to: readonly Point[];
};
export type Box = { left: number; top: number; right: number; low: number };

const read = new Map<string, readonly Stroke[]>();

export function strokes(path: string): readonly Stroke[] {
  const known = read.get(path);
  if (known) return known;
  const all: Stroke[] = [];
  let at: Point = [0, 0];
  let start: Point = [0, 0];
  for (const [, how, rest] of path.matchAll(/([Mmlqcz])([^Mmlqcz]*)/g)) {
    const numbers = (rest?.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    const to: Point[] = [];
    if (how === 'M') at = [0, 0];
    for (let i = 0; i + 1 < numbers.length; i += 2) {
      to.push([at[0] + (numbers[i] as number), at[1] + (numbers[i + 1] as number)]);
    }
    if (how === 'z') at = start;
    else at = to[to.length - 1] ?? at;
    if (how === 'm' || how === 'M') start = at;
    all.push({ how: how?.toLowerCase() as Stroke['how'], to });
  }
  // titles come and go, letters stay few: a full shelf is emptied, and the next title fills it again in a moment
  if (read.size >= 2000) read.clear();
  read.set(path, all);
  return all;
}

/** The box round an outline. The points that bend a curve count too: a hair more than it needs, never less. */
export function boxOf(path: string): Box {
  const box = { left: 1e9, top: 1e9, right: -1e9, low: -1e9 };
  for (const { to } of strokes(path)) {
    for (const [x, y] of to) {
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.low = Math.max(box.low, y);
    }
  }
  return box;
}

/** An outline as closed lines of straight pieces, for asking whether a point lies inside. */
export function flat(path: string, pieces = 5): Point[][] {
  const all: Point[][] = [];
  let line: Point[] = [];
  let at: Point = [0, 0];
  for (const { how, to } of strokes(path)) {
    if (how === 'z') {
      if (line.length > 2) all.push(line);
      line = [];
      continue;
    }
    if (how === 'm') {
      if (line.length > 2) all.push(line);
      line = [];
    }
    const end = to[to.length - 1] as Point;
    if (how === 'm' || how === 'l') line.push(end);
    else {
      for (let i = 1; i <= pieces; i++) {
        const t = i / pieces;
        const u = 1 - t;
        if (how === 'q') {
          const [a] = to as [Point, Point];
          line.push([
            u * u * at[0] + 2 * u * t * a[0] + t * t * end[0],
            u * u * at[1] + 2 * u * t * a[1] + t * t * end[1],
          ]);
        } else {
          const [a, b] = to as [Point, Point, Point];
          line.push([
            u ** 3 * at[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t ** 3 * end[0],
            u ** 3 * at[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t ** 3 * end[1],
          ]);
        }
      }
    }
    at = end;
  }
  if (line.length > 2) all.push(line);
  return all;
}

/** Is the point inside? Counts how often the outline winds round it, as a browser does when it fills. */
export function inside(lines: readonly (readonly Point[])[], x: number, y: number): boolean {
  let wound = 0;
  for (const line of lines) {
    for (let i = 0; i < line.length; i++) {
      const a = line[i] as Point;
      const b = line[(i + 1) % line.length] as Point;
      if (a[1] <= y === b[1] <= y) continue;
      const cross = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (b[1] > a[1] ? cross > 0 : cross < 0) wound += b[1] > a[1] ? 1 : -1;
    }
  }
  return wound !== 0;
}
