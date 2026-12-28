/**
 * How wide a word stands, in letters of average width: a title is fitted to its column by this before any font has come, so it must
 * hold for "Sam" as well as for "Till". Measured over the page's seven typefaces and rounded up.
 */
const WIDTHS: readonly (readonly [RegExp, number])[] = [
  [/[MWÆŒ@]/u, 1.62],
  [/[mwæœ—]/u, 1.5],
  [/[\p{Lu}&%]/u, 1.2],
  [/[ijlI|!.,:;'’·]/u, 0.62],
  [/[ftr\s()-]/u, 0.75],
];

const widthOf = (letter: string): number =>
  WIDTHS.find(([some]) => some.test(letter.normalize('NFD').charAt(0)))?.[1] ?? 1;

export const wide = (text: string): number =>
  Math.max(
    1,
    Number([...text.normalize('NFC')].reduce((all, one) => all + widthOf(one), 0).toFixed(2)),
  );

/** Its widest word, which is never broken. */
export const widest = (text: string): number => Math.max(...text.split(/\s+/).map(wide));

/** A capital with a sign above it, or a letter with two of them, reaches into the line before. */
export const ACCENTS = /[À-ÅÇ-ÏÑ-ÖØ-Ýḱ-ỿŠŽČŘŇĎŤĚŮŐŰŻŹĆŃŚ]/u;
export const STACKED = /[ẤẦẨẪẬẮẰẲẴẶẾỀỂỄỆỐỒỔỖỘỚỜỞỠỢỨỪỬỮỰấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữựǕǗǙǛǖǘǚǜ]/u;
/** Letters that begin left of where they stand. */
export const HANGS = /^[Jj]/u;
