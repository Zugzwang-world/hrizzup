import type { Point } from './path.ts';
import type { LetterSet } from './sets.ts';
import table from './sticks.json' with { type: 'json' };

/**
 * Letters of single strokes, six units high: what a sign maker bends out of tin for light bulbs. Capitals only, as on
 * every such sign. For setting lines of them they are a lettering like the others, made of plain boxes.
 */
const TABLE = table as Record<string, string>;
const known = new Map<string, Point[][]>();

/** Accents, as strokes over the middle of their letter. `. .` is a dot: one bulb. */
const MARKS: Record<string, Point[][]> = {
  '\u0300': [
    [
      [30, -165],
      [-65, -265],
    ],
  ],
  '\u0301': [
    [
      [-30, -165],
      [65, -265],
    ],
  ],
  '\u0302': [
    [
      [-95, -165],
      [0, -255],
      [95, -165],
    ],
  ],
  '\u0303': [
    [
      [-115, -180],
      [-45, -235],
      [35, -185],
      [115, -240],
    ],
  ],
  '\u0304': [
    [
      [-100, -200],
      [100, -200],
    ],
  ],
  '\u0307': [
    [
      [0, -205],
      [0, -205],
    ],
  ],
  '\u0308': [
    [
      [-95, -205],
      [-95, -205],
    ],
    [
      [95, -205],
      [95, -205],
    ],
  ],
  '\u030a': [
    [
      [0, -160],
      [-60, -215],
      [0, -270],
      [60, -215],
      [0, -160],
    ],
  ],
  '\u030b': [
    [
      [-90, -165],
      [-30, -265],
    ],
    [
      [50, -165],
      [110, -265],
    ],
  ],
  '\u030c': [
    [
      [-95, -255],
      [0, -165],
      [95, -255],
    ],
  ],
};

/** The strokes of a letter in a box 600 high; an accent stands above it. */
export function sticksOf(ch: string): readonly Point[][] {
  const [plain = '', ...marks] = [...ch.normalize('NFD')];
  const from = TABLE[ch.toUpperCase()] ?? TABLE[plain.toUpperCase()] ?? TABLE[ch];
  if (!from) return [];
  const seen = known.get(ch);
  if (seen) return seen;
  const lines = from.split('|').map((line) => {
    const n = line.trim().split(/\s+/).map(Number);
    const points: Point[] = [];
    for (let i = 0; i + 1 < n.length; i += 2)
      points.push([(n[i] as number) * 100, (n[i + 1] as number) * 100]);
    return points;
  });
  const middle = wideOf(lines) / 2;
  for (const mark of marks)
    for (const line of MARKS[mark] ?? []) lines.push(line.map(([x, y]) => [x + middle, y]));
  known.set(ch, lines);
  return lines;
}

/** How wide a letter's own strokes are, its accent not counted. */
const wideOf = (lines: readonly Point[][]) =>
  Math.round(
    Math.max(40, ...lines.flatMap((line) => line.flatMap(([x, y]) => (y < 0 ? [] : [x])))),
  );
export const stickWide = (ch: string): number => wideOf(sticksOf(ch));

const glyphs: Record<string, readonly (string | number)[]> = {};
const give = (ch: string, high: number) => {
  const wide = stickWide(ch);
  glyphs[ch] = [wide + 155, `m0-${high}l${wide} 0l0 ${high}l${-wide} 0z`];
};
for (const ch of Object.keys(TABLE)) {
  give(ch, 600);
  if (!/^[A-Z]$/.test(ch)) continue;
  for (const mark of Object.keys(MARKS)) {
    const one = (ch + mark).normalize('NFC');
    if ([...one].length > 1) continue;
    give(one, 880);
    if (one.toLowerCase() !== one) give(one.toLowerCase(), 880);
  }
}

export const STICKS: LetterSet = {
  name: 'sticks',
  face: '',
  notice: '',
  licence: '',
  cap: 600,
  low: 600,
  space: 270,
  gap: 0.5,
  glyphs,
  kern: {},
};
