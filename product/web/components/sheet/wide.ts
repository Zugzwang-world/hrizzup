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

/**
 * How wide a text is, against the size it is set in: `whole`, or by its longest word. A title is fitted by it, so no word of it breaks
 * and none is smaller than it has to be, with no code in the visitor's browser.
 */
export function widthOf(text: string, face: TextFace, whole = false): number {
  const even = face === 'mono' || face === 'typewriter';
  const wide = (letters: readonly string[]) =>
    letters.reduce((sum, letter) => sum + wideOf(letter, even), 0) * LETTER[face];
  if (whole) return Math.max(LETTER[face], wide([...text]));
  const words = text
    .split(/\s+/)
    .map((word) => (SQUARE.test(word) ? [...word].slice(0, 4) : [...word]));
  return Math.max(LETTER[face], ...words.map(wide));
}
