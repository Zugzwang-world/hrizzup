import { type Box, boxOf, strokes } from './path.ts';
import { isSet, LETTER_SETS, type LetterSet } from './sets.ts';

/** One letter where it stands. `path` begins at its own place, so all of them joined are one outline. */
export type Letter = {
  /** The letter of the lettering that stands for it: a straight mark for a curly one. */
  readonly ch: string;
  readonly path: string;
  readonly box: Box;
};
export type Laid = {
  readonly letters: readonly Letter[];
  readonly path: string;
  readonly wide: number;
  readonly high: number;
  /** The height of a capital on the smallest and the largest line. */
  readonly cap: number;
  readonly rows: readonly string[];
  readonly rowBoxes: readonly Box[];
};

export type LayAs = {
  /** The shape of the room: how many times wider than high it may get before another line is better. */
  readonly room: number;
  /** same: every line alike. fill: every line as wide as the widest, as on a poster */
  readonly fit?: 'same' | 'fill';
  readonly align?: 'left' | 'middle' | 'right';
  readonly most?: number;
  /**
   * How many capitals' height one line may be wide. Then the letters have a size of their own: as few lines as that allows,
   * evenly filled, whatever shape the room has.
   */
  readonly line?: number;
};

const LIKE: Record<string, string> = {
  '‘': "'",
  '’': "'",
  '“': '"',
  '”': '"',
  '–': '-',
  '—': '-',
  '‑': '-',
  '…': '.',
  '\u00a0': ' ',
};

/** The letter this set really has for a character: itself, its plain cousin, itself without the accent, or its capital. */
function has(set: LetterSet, ch: string): string | null {
  const plain = ch.normalize('NFD').replace(/\p{M}/gu, '');
  for (const one of [ch, LIKE[ch], plain, plain.toUpperCase()]) {
    if (one && Object.hasOwn(set.glyphs, one)) return one;
  }
  return null;
}

/** Can this lettering write all of it? Thai, Greek or a picture character is written in the page's own type instead. */
export function writes(set: LetterSet, text: string): boolean {
  // joiners and accents that stand alone are nothing to see, and nothing to miss
  const all = [...text.normalize('NFC')].filter((ch) => !/[\s\p{Cf}\p{M}]/u.test(ch));
  return all.length > 0 && all.every((ch) => has(set, ch) !== null);
}

/** Moves an outline and makes it larger or smaller, without the small errors of rounding adding up. */
export function put(path: string, x: number, y: number, k = 1): string {
  let ax = 0;
  let ay = 0;
  let sx = 0;
  let sy = 0;
  let out = '';
  let first = true;
  for (const { how, to } of strokes(path)) {
    if (how === 'z') {
      out += 'z';
      ax = sx;
      ay = sy;
      continue;
    }
    const goes = to.map(([px, py]) => [Math.round(x + px * k), Math.round(y + py * k)] as const);
    const from = first ? [0, 0] : [ax, ay];
    out +=
      (first ? 'M' : how) +
      goes
        .flatMap(([px, py]) => [px - (from[0] as number), py - (from[1] as number)])
        .map((v, i) => (i && v >= 0 ? ' ' : '') + v)
        .join('');
    first = false;
    [ax, ay] = goes[goes.length - 1] as readonly [number, number];
    if (how === 'm') [sx, sy] = [ax, ay];
  }
  return out;
}

type Row = {
  readonly text: string;
  readonly marks: { ch: string; parts: [string, number, number][]; box: Box }[];
  readonly box: Box;
};

const pairs = new WeakMap<LetterSet, Map<string, number>>();
function kernOf(set: LetterSet, a: string, b: string): number {
  let table = pairs.get(set);
  if (!table) {
    table = new Map();
    for (const [first, row] of Object.entries(set.kern)) {
      for (const [, second, by] of row.matchAll(/([\s\S])(-?\d+),/g)) {
        table.set(first + second, Number(by));
      }
    }
    pairs.set(set, table);
  }
  const plain = (ch: string) => ch.normalize('NFD').charAt(0);
  return table.get(plain(a) + plain(b)) ?? 0;
}

function rowOf(set: LetterSet, text: string, extra: number): Row {
  const track = (isSet(set.name) ? LETTER_SETS[set.name].track : 0) + extra;
  const marks: Row['marks'] = [];
  const box: Box = { left: 1e9, top: 1e9, right: -1e9, low: -1e9 };
  let x = 0;
  let last = '';
  for (const raw of text.normalize('NFC')) {
    if (/\s/.test(raw)) {
      x += Math.max(200, set.space);
      last = '';
      continue;
    }
    const ch = has(set, raw);
    if (!ch) continue;
    if (last) x += kernOf(set, last, ch) + track;
    const [wide, path, under, ux, uy] = set.glyphs[ch] as [
      number,
      string,
      string?,
      number?,
      number?,
    ];
    const parts: [string, number, number][] = [[path, x, 0]];
    const own = boxOf(path);
    const at: Box = { left: x + own.left, right: x + own.right, top: own.top, low: own.low };
    const base = under === undefined ? undefined : set.glyphs[under];
    if (base) {
      const dx = x + (ux ?? 0);
      const dy = uy ?? 0;
      parts.unshift([base[1] as string, dx, dy]);
      const b = boxOf(base[1] as string);
      at.left = Math.min(at.left, dx + b.left);
      at.right = Math.max(at.right, dx + b.right);
      at.top = Math.min(at.top, dy + b.top);
      at.low = Math.max(at.low, dy + b.low);
    }
    marks.push({ ch, parts, box: at });
    box.left = Math.min(box.left, at.left);
    box.right = Math.max(box.right, at.right);
    box.top = Math.min(box.top, at.top);
    box.low = Math.max(box.low, at.low);
    x += wide;
    last = ch;
  }
  if (!marks.length) Object.assign(box, { left: 0, right: 1, top: -set.cap, low: 0 });
  return { text, marks, box };
}

/** Every way to break words into so many lines. */
function* breaks(words: readonly string[], lines: number): Generator<string[]> {
  if (lines === 1) {
    yield [words.join(' ')];
    return;
  }
  for (let i = 1; i <= words.length - lines + 1; i++) {
    for (const rest of breaks(words.slice(i), lines - 1))
      yield [words.slice(0, i).join(' '), ...rest];
  }
}

/** Sets a line of words as large as the room allows, on one line or several. */
export function lay(text: string, set: LetterSet, as: LayAs): Laid {
  const { fit = 'same', align = 'left', most = 4 } = as;
  const given = text
    .trim()
    .split(/\s*\n\s*/)
    .filter(Boolean);
  const words = (given.length > 1 ? given : text.trim().split(/\s+/)).filter(Boolean);
  if (!words.length) words.push(' ');
  const wideOf = new Map<string, Row>();
  const rowFor = (t: string) => {
    let row = wideOf.get(t);
    if (!row) {
      row = rowOf(set, t, 0);
      wideOf.set(t, row);
    }
    return row;
  };
  const gap =
    set.cap * (set.gap ?? (isSet(set.name) ? LETTER_SETS[set.name].gap : undefined) ?? 0.16);

  const stack = (rows: readonly Row[]) => {
    const widest = Math.max(...rows.map((r) => r.box.right - r.box.left));
    const sizes = rows.map((r) => {
      const own = r.box.right - r.box.left;
      // a short word becomes the big one, but never a giant
      return fit === 'fill' && rows.length > 1 ? Math.min(widest / own, 2.4) : 1;
    });
    let y = 0;
    const at = rows.map((r, i) => {
      const k = sizes[i] as number;
      // 'same' lines keep one pitch, so a line without a tail doesn't jump up
      const top = fit === 'same' ? Math.min(r.box.top, -set.cap) : r.box.top;
      const base = y - top * k;
      y = base + (fit === 'same' && i < rows.length - 1 ? Math.max(r.box.low, 0) : r.box.low) * k;
      if (i < rows.length - 1) y += gap;
      return base;
    });
    return { widest, sizes, at, high: y };
  };

  let best: { rows: Row[]; how: ReturnType<typeof stack>; size: number } | null = null;
  const options: string[][] = [];
  if (given.length > 1) options.push(words);
  else {
    const n = Math.min(most, words.length);
    for (let lines = 1; lines <= n; lines++) {
      if (words.length > 9 && lines > 1) {
        // a whole sentence: fill the lines evenly instead of trying everything
        const long = text.length / lines;
        const rows: string[] = [''];
        for (const word of words) {
          const now = rows[rows.length - 1] as string;
          if (now && now.length + word.length / 2 > long && rows.length < lines) rows.push(word);
          else rows[rows.length - 1] = now ? `${now} ${word}` : word;
        }
        options.push(rows);
      } else for (const one of breaks(words, lines)) options.push(one);
    }
  }
  for (const option of options) {
    const rows = option.map(rowFor);
    const how = stack(rows);
    // how large the letters stand in a room of this shape; one line less is worth a little
    let size = Math.min(as.room / how.widest, 1 / how.high) * 0.94 ** (rows.length - 1);
    if (as.line) {
      const over = how.widest / set.cap / as.line;
      size = over > 1 ? 1 / over : 100 - rows.length * 10 + 1 / (1 + over);
    }
    if (!best || size > best.size * 1.001) best = { rows, how, size };
  }
  const { rows, how } = best as NonNullable<typeof best>;

  const letters: Letter[] = [];
  const rowBoxes: Box[] = [];
  let left = 1e9;
  let right = -1e9;
  rows.forEach((row, i) => {
    const k = how.sizes[i] as number;
    const own = (row.box.right - row.box.left) * k;
    const spare = how.widest - own;
    const x = -row.box.left * k + (align === 'middle' ? spare / 2 : align === 'right' ? spare : 0);
    const y = how.at[i] as number;
    for (const mark of row.marks) {
      letters.push({
        ch: mark.ch,
        path: mark.parts.map(([p, px, py]) => put(p, x + px * k, y + py * k, k)).join(''),
        box: {
          left: x + mark.box.left * k,
          right: x + mark.box.right * k,
          top: y + mark.box.top * k,
          low: y + mark.box.low * k,
        },
      });
    }
    rowBoxes.push({
      left: x + row.box.left * k,
      right: x + row.box.right * k,
      top: y - set.cap * k,
      low: y,
    });
    left = Math.min(left, x + row.box.left * k);
    right = Math.max(right, x + row.box.right * k);
  });
  return {
    letters,
    path: letters.map((one) => one.path).join(''),
    wide: Math.max(1, right - Math.min(0, left)),
    high: Math.max(1, how.high),
    cap: set.cap * Math.min(...how.sizes),
    rows: rows.map((r) => r.text),
    rowBoxes,
  };
}
