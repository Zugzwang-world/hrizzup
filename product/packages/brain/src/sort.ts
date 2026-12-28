import { cardOf, OWN } from './card.ts';
import { cardFor } from './knowledge/cards.ts';
import type { RecordLike } from './page.ts';
import type { Card, How } from './types.ts';
import { type Colour, isWord } from './words.ts';

/** A small picture of a thing: 4 numbers a point (red, green, blue, see-through), row after row. */
export type Still = { wide: number; tall: number; data: ArrayLike<number> };

export type Measured = Pick<Card, 'full' | 'dark' | 'warm' | 'straight' | 'colours'> & {
  loud: number;
};

const HUES: readonly (readonly [number, Colour])[] = [
  [12, 'red'],
  [42, 'orange'],
  [68, 'yellow'],
  [155, 'green'],
  [190, 'teal'],
  [255, 'blue'],
  [290, 'purple'],
  [342, 'pink'],
  [361, 'red'],
];

function colourOf(r: number, g: number, b: number): Colour {
  const hi = Math.max(r, g, b);
  const lo = Math.min(r, g, b);
  const spread = hi - lo;
  if (hi < 46) return 'black';
  if (spread < 24 || spread / hi < 0.14) return hi > 212 ? 'white' : hi < 70 ? 'black' : 'grey';
  const turn =
    hi === r ? ((g - b) / spread + 6) % 6 : hi === g ? (b - r) / spread + 2 : (r - g) / spread + 4;
  const hue = turn * 60;
  if (hue >= 12 && hue < 48 && hi < 175) return 'brown';
  return HUES.find(([to]) => hue < to)?.[1] ?? 'red';
}

/** What can be read off a picture of a thing: how full, dark, warm, loud and straight it is, and its colours. */
export function measure(still: Still): Measured {
  const { wide, tall, data } = still;
  const light = new Float32Array(wide * tall);
  const colours = new Map<Colour, number>();
  let seen = 0;
  let dark = 0;
  let warm = 0;
  let strong = 0;
  for (let i = 0; i < wide * tall; i += 1) {
    const [r, g, b, a] = [
      data[i * 4] ?? 0,
      data[i * 4 + 1] ?? 0,
      data[i * 4 + 2] ?? 0,
      data[i * 4 + 3] ?? 255,
    ];
    const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    light[i] = l;
    if (a < 128) continue;
    seen += 1;
    dark += 1 - l;
    warm += (r - b) / 255;
    strong += (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    const colour = colourOf(r, g, b);
    colours.set(colour, (colours.get(colour) ?? 0) + 1);
  }
  // Edges: how many there are says how full it is, how many lie flat or upright says how straight.
  let edges = 0;
  let straight = 0;
  let sum = 0;
  let squares = 0;
  for (let y = 1; y < tall - 1; y += 1) {
    for (let x = 1; x < wide - 1; x += 1) {
      const i = y * wide + x;
      const dx = (light[i + 1] ?? 0) - (light[i - 1] ?? 0);
      const dy = (light[i + wide] ?? 0) - (light[i - wide] ?? 0);
      const size = Math.hypot(dx, dy);
      sum += light[i] ?? 0;
      squares += (light[i] ?? 0) ** 2;
      if (size < 0.12) continue;
      edges += 1;
      if (Math.min(Math.abs(dx), Math.abs(dy)) < 0.12 * Math.max(Math.abs(dx), Math.abs(dy)))
        straight += 1;
    }
  }
  const area = Math.max(1, (wide - 2) * (tall - 2));
  const spread = Math.sqrt(Math.max(0, squares / area - (sum / area) ** 2));
  const points = Math.max(1, seen);
  const percent = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
  return {
    full: percent((edges / area) * 260),
    dark: percent((dark / points) * 100),
    warm: percent(50 + (warm / points) * 125),
    loud: percent((strong / points) * 90 + spread * 130),
    straight: percent((straight / Math.max(1, edges)) * 160),
    colours: [...colours.entries()]
      .sort((a, b) => b[1] - a[1])
      .filter(([, count]) => count / points > 0.08)
      .slice(0, 3)
      .map(([colour]) => colour),
  };
}

/** What changed between a thing and the one it was made from: the ends of the paths its steps touched. */
export type Changes = { fill: number; look: number; light?: boolean };

/**
 * A card for something new, at once and with no AI: a remix keeps its parent's card, a picture of it
 * says how it looks now, its record says the rest. Nobody waits for a sorted shelf.
 */
export function sort(
  thing: { id: string; is: string },
  more: {
    parent?: Card;
    record?: RecordLike;
    changes?: Changes;
    still?: Still;
    /** “This is something else”: what its owner says it is. Only our own words for that count. */
    job?: Card['job'];
  } = {},
): Card {
  const said = more.job?.filter((job) => isWord('job', job)) ?? [];
  const parent =
    more.parent ?? OWN[thing.is] ?? cardFor(thing.is) ?? (more.record && cardOf(more.record));
  const base = parent ?? cardOf({ key: thing.is, version: 1 });
  const seen = more.still ? measure(more.still) : undefined;
  const how: Record<string, How> = {
    job: said.length > 0 ? 'said' : parent ? 'inherited' : 'guessed',
    mood: 'inherited',
    goes: 'inherited',
    ...(seen
      ? {
          loud: 'measured',
          full: 'measured',
          dark: 'measured',
          warm: 'measured',
          colours: 'measured',
        }
      : {}),
  };
  return {
    ...base,
    ...(seen ? { ...seen, loud: Math.round((seen.loud + base.loud) / 2) } : {}),
    ...(said.length > 0 ? { job: said } : {}),
    id: thing.id,
    sort: 'remix',
    from: base.id,
    how,
  };
}
