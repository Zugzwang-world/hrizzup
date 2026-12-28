import type { TextFace } from '@hrizzup/remix';

/**
 * How wide each letter from the space to the tilde is, in tenths of an ordinary one (`a` is 10, `z` 35): measured in the bold cuts of
 * our typefaces, which hardly differ in this once each is held against its own ordinary letter.
 */
const WIDE =
  '569cbif5669c5758cbcccccbcc66bcbahfeefdcff79eciffdfecdfeleed787bb5bcacb8bc66c6icccc9a8cbgbba767c';

/** An ordinary letter against the size it is set in, a little over what the widest words need. */
const LETTER: Readonly<Record<TextFace, number>> = {
  grotesk: 0.545,
  serif: 0.495,
  slab: 0.54,
  round: 0.56,
  narrow: 0.43,
  news: 0.58,
  mono: 0.6,
  typewriter: 0.6,
};

/** Chinese, Japanese, Korean: letters in a square, and a line may end after each. */
const SQUARE = /[\u2e80-\u9fff\uac00-\ud7af]/;

function wideOf(letter: string, even: boolean): number {
  // An accent takes no room of its own.
  const plain = letter.normalize('NFD').replace(/\p{M}/gu, '');
  if (plain === '') return 0;
  // Pictures stand in a square as well.
  if ((plain.codePointAt(0) ?? 0) >= 0x2e80) return 2;
  return even ? 1 : Number.parseInt(WIDE[plain.charCodeAt(0) - 32] ?? 'b', 36) / 10;
}

const isEven = (face: TextFace) => face === 'mono' || face === 'typewriter';
const wide = (letters: readonly string[], face: TextFace) =>
  letters.reduce((sum, letter) => sum + wideOf(letter, isEven(face)), 0) * LETTER[face];
const wordsOf = (text: string): string[][] =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (SQUARE.test(word) ? [...word].slice(0, 4) : [...word]));

/**
 * How wide the longest word of a text is, against the size it is set in. A title is fitted by it, so no word of it breaks, with no code
 * in the visitor's browser.
 */
export const widthOf = (text: string, face: TextFace): number =>
  Math.max(LETTER[face], ...wordsOf(text).map((word) => wide(word, face)));

/** The narrowest a text can be on one line, on two, on three, and so on to `most`. */
export function widthsOf(text: string, face: TextFace, most: number): number[] {
  const words = wordsOf(text).map((word) => wide(word, face));
  const space = wide([' '], face);
  const line = (from: number, to: number) =>
    words.slice(from, to).reduce((sum, word) => sum + word + space, -space);
  // `best[n]`: the first n words on as many lines as there have been rounds.
  let best = words.map((_, at) => line(0, at + 1));
  const all = [best.at(-1) ?? LETTER[face]];
  while (all.length < Math.min(most, words.length)) {
    const before = best;
    best = words.map((_, at) =>
      Math.min(
        before[at] ?? 0,
        ...before.slice(0, at).map((width, cut) => Math.max(width, line(cut + 1, at + 1))),
      ),
    );
    all.push(best.at(-1) ?? 0);
  }
  return all;
}

/**
 * The size of a title that is as big as it goes: on as many lines as let it be largest, with the whole of it on one screen. A short one
 * stays on one line, unless it shares its band and has only a `narrow` part of the page. `line` is the height of its lines: signs above
 * the letters need more.
 */
export function asBigAsItGoes(text: string, face: TextFace, line = 0.9, narrow = false): string {
  const lines = widthsOf(text, face, [...text].length <= 14 && !narrow ? 1 : 8);
  const sizes = lines.map((width, at) => {
    const high = line * (at + 1) + 0.38;
    return `min(97cqi / ${width.toFixed(2)}, var(--screen) * ${(0.8 / high).toFixed(3)})`;
  });
  return sizes.length > 1 ? `max(${sizes.join(', ')})` : (sizes[0] ?? '');
}

/** A capital with a sign above it, or a letter with two of them, reaches into the line before. */
export const ACCENTS = /[À-ÅÇ-ÏÑ-ÖØ-Ýḱ-ỿŠŽČŘŇĎŤĚŮŐŰŻŹĆŃŚ]/u;
export const STACKED = /[ẤẦẨẪẬẮẰẲẴẶẾỀỂỄỆỐỒỔỖỘỚỜỞỠỢỨỪỬỮỰấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữựǕǗǙǛǖǘǚǜ]/u;
/** Letters that begin left of where they stand. */
export const HANGS = /^[Jj]/u;
