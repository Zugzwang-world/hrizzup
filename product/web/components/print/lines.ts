/** What a line of letters covers, at size one: its width, and how far it reaches left of its start, up and down. */
export type Measured = { wide: number; left: number; up: number; down: number };

export type SetLines = {
  lines: { text: string; size: number; x: number; y: number }[];
  /** How far down the last letter reaches. */
  tall: number;
};

/** A word with more letters than this may be broken, when it would be a hairline otherwise. */
export const LONG = 22;

/** At the end of a piece that belongs to the next one: nobody sees it. */
const GOES_ON = '\u2060';

/** The words, a very long one in pieces of about the same length. */
export function inPieces(text: string): string[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((word) => {
      const letters = [...word];
      if (letters.length <= LONG) return [word];
      const each = Math.ceil(letters.length / Math.ceil(letters.length / 16));
      const many = Math.ceil(letters.length / each);
      return Array.from(
        { length: many },
        (_, at) =>
          letters.slice(at * each, (at + 1) * each).join('') + (at < many - 1 ? GOES_ON : ''),
      );
    });
}

const joined = (words: readonly string[]) => words.join(' ').replaceAll(`${GOES_ON} `, '');

/** The room between two lines, as a share of the sheet's width. */
const GAP = 0.028;

/** Every way to break the words into lines, as long as there are few enough of them. */
function breaks(words: readonly string[]): string[][] {
  if (words.length > 9) {
    // Too many ways: pairs of lines of about the same length do.
    return [2, 3, 4, 5].map((many) => {
      const each = Math.ceil(words.length / many);
      return Array.from({ length: many }, (_, at) =>
        joined(words.slice(at * each, (at + 1) * each)),
      ).filter(Boolean);
    });
  }
  return Array.from({ length: 2 ** Math.max(0, words.length - 1) }, (_, way) => {
    const lines: string[][] = [];
    words.forEach((word, at) => {
      if (at > 0 && !(way & (1 << (at - 1)))) lines.at(-1)?.push(word);
      else lines.push([word]);
    });
    return lines.map(joined);
  });
}

/**
 * Sets words from edge to edge. Each line becomes as wide as the room; of all the ways to break them, the one that covers most of the
 * room wins. Lines too tall for it together are all made smaller by the same share.
 */
export function bestLines(
  words: readonly string[],
  room: { wide: number; tall: number },
  measure: (line: string) => Measured,
): SetLines {
  const gap = room.wide * GAP;
  let best: { covers: number; set: SetLines } | undefined;
  for (const lines of breaks(words)) {
    const measured = lines.map((text) => ({ text, ...measure(text) }));
    const sizes = measured.map(({ wide }) => room.wide / Math.max(wide, 0.01));
    const letters = measured.reduce(
      (sum, { up, down }, at) => sum + (up + down) * (sizes[at] as number),
      0,
    );
    const gaps = gap * (lines.length - 1);
    const smaller = Math.min(1, (room.tall - gaps) / letters);
    if (smaller <= 0) continue;
    // A little word blown up beside small ones shouts the wrong thing: lines of about the same size are better.
    const even = (Math.min(...sizes) / Math.max(...sizes)) ** 0.4;
    const covers = ((letters * smaller * smaller) / room.tall) * even;
    if (best && covers <= best.covers) continue;
    let y = 0;
    const set = measured.map(({ text, left, up, down }, at) => {
      const size = (sizes[at] as number) * smaller;
      const line = { text, size, x: left * size, y: y + up * size };
      y += (up + down) * size + gap;
      return line;
    });
    best = { covers, set: { lines: set, tall: y - gap } };
  }
  return best?.set ?? { lines: [], tall: 0 };
}
