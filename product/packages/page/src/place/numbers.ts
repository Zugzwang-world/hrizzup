/**
 * Numbers that call somebody, in what people typed. Digits of every script count, with whatever people put between them, and no letter
 * beside them matters: Thai has no spaces between words, and "call0812345678" is a number all the same.
 */

/** From where to where something is cut out of a text. */
export type Cut = [from: number, to: number];

/** The same text, as long as before, with each digit of another script as the plain one. */
export function digitsIn(text: string): string {
  return text.replace(/(?![0-9])\p{Nd}/gu, (one) => {
    const code = one.codePointAt(0) ?? 0;
    // Mathematical digits stand in five rows of ten; every other script's begin at a code that ends in 0 or in 6.
    if (one.length === 2 && code >= 0x1d7ce && code <= 0x1d7ff) {
      return `${(code - 0x1d7ce) % 10}\u2060`;
    }
    const low = code % 16;
    const isFromSix = low > 9 || !/\p{Nd}/u.test(String.fromCodePoint(code - low));
    return `${isFromSix ? low - 6 : low}${one.length === 2 ? '\u2060' : ''}`;
  });
}

/** How far apart two digits of one number may stand, in what is neither a letter nor a digit. */
const APART = 6;

/**
 * Finds one number however it is typed: with its country or without, in brackets, with dots, dashes or line breaks. Seven of its
 * digits in a row are enough, so a number that was written down with a second one after it is found by either. `null` when there is
 * no number to look for.
 */
export function typedPhone(phone: string): ((plain: string) => Cut[]) | null {
  const whole = digitsIn(phone).replace(/\D/g, '');
  if (whole.length < 5) return null;
  const size = Math.min(7, whole.length);
  const parts = new Set<string>();
  for (let i = 0; i + size <= whole.length; i += 1) parts.add(whole.slice(i, i + size));
  // Ten million is no telephone number.
  if (parts.size > 1) parts.delete('0'.repeat(size));

  return (plain) => {
    const found: Cut[] = [];
    for (const row of rowsOf(plain)) {
      const said = row.map((at) => plain[at]).join('');
      let from = -1;
      let to = -1;
      const push = () => {
        if (from >= 0) found.push(widened(plain, row, from, to));
      };
      for (let i = 0; i + size <= said.length; i += 1) {
        if (!parts.has(said.slice(i, i + size))) continue;
        if (from >= 0 && i <= to + 1) to = i + size - 1;
        else {
          push();
          [from, to] = [i, i + size - 1];
        }
      }
      push();
    }
    return found;
  };
}

/** Digits that stand close enough to be one number: where each of them is. */
function rowsOf(plain: string): number[][] {
  const rows: number[][] = [];
  let row: number[] = [];
  let last = -1;
  for (const { index } of plain.matchAll(/[0-9]/g)) {
    const between = plain.slice(last + 1, index);
    if (row.length > 0 && (between.length > APART || /[\p{L}]/u.test(between))) {
      rows.push(row);
      row = [];
    }
    row.push(index);
    last = index;
  }
  return row.length > 0 ? [...rows, row] : rows;
}

const COUNTRY = /(?:\+|(?<![0-9.:])00)[ (]{0,2}(?:[0-9][ \u00a0().\-\u2010-\u2015]{0,3}){1,4}$/;

/** What belongs to a number that was found: the country or the nought before it, digits that touch it, its brackets. */
function widened(plain: string, row: readonly number[], first: number, last: number): Cut {
  const at = (k: number) => row[k] ?? Number.NaN;
  const touches = (k: number) => at(k) === at(k - 1) + 1;
  let i = first;
  let j = last;
  while (touches(i)) i -= 1;
  while (touches(j + 1)) j += 1;
  // "0 81 234 5678", "(0)81": a nought that stands alone.
  if (plain[at(i - 1)] === '0' && !touches(i - 1) && at(i) - at(i - 1) < 4) i -= 1;
  let from = at(i);
  let to = at(j) + 1;
  from -= COUNTRY.exec(plain.slice(Math.max(0, from - 24), from))?.[0].length ?? 0;
  while (/[+([]/.test(plain[from - 1] ?? '')) from -= 1;
  const said = plain.slice(from, to);
  if (said.split(/[([]/).length > said.split(/[)\]]/).length && /[)\]]/.test(plain[to] ?? ''))
    to += 1;
  return [from, to];
}

const GAP = '[ \\u00a0\\u2000-\\u200d\\u2010-\\u2015\\u202f\\u2060().\\-]{0,4}';
const more = (least: number) => `(?:${GAP}[0-9]){${least},}`;
/** What reads as a number to call, for whoever wants nobody reached: a country, a leading nought, or the way some countries write. */
const NUMBERS = [
  new RegExp(`\\(?\\+[ (]{0,2}[0-9]${more(6)}\\)?`, 'g'),
  new RegExp(`(?<![0-9])\\(?0[0-9]${more(6)}`, 'g'),
  /(?<![0-9])(?:1[ .-]?)?\(?[0-9]{3}\)?[ .-]{1,2}[0-9]{3}[ .-][0-9]{4}(?![0-9])/g,
  /(?<![0-9])[2-9][0-9]{9}(?![0-9])/g,
  /(?<![0-9])[6-9][0-9]{4}[ -][0-9]{5}(?![0-9])/g,
];
/** Any number after a word that says what it is for. */
const AFTER_WORD = new RegExp(
  `(?:(?<!\\p{L})(?:call|phone|tel|telephone|mobile|cell|whatsapp|viber|signal|sms|text|fax|line)(?!\\p{L})|โทร|เบอร์)[^0-9\\n]{0,14}([0-9]${more(5)})`,
  'giu',
);
const DAY = '(?:0?[1-9]|[12][0-9]|3[01])';
const YEAR = '(?:19|20|25)[0-9]{2}';
/** Hours, days and years, which are made of the same digits: with nothing more of a number at either end. */
const NEVER = [
  /(?<![0-9]|[0-9]\.)(?:[01]?[0-9]|2[0-4])[.:][0-5][0-9](?!\.?[0-9])/g,
  new RegExp(`(?<![0-9]|[0-9][./-])${DAY}([./-])${DAY}\\1${YEAR}(?![0-9]|[./-][0-9])`, 'g'),
  new RegExp(`(?<![0-9]|[0-9][./-])${YEAR}([./-])${DAY}\\1${DAY}(?![0-9]|[./-][0-9])`, 'g'),
  /(?<![0-9])(?:[01][0-9]|2[0-4])[0-5][0-9] ?[-\u2010-\u2015] ?(?:[01][0-9]|2[0-4])[0-5][0-9](?![ -]?[0-9])/g,
  new RegExp(`(?<![0-9])${YEAR}(?= ?[-\\u2010-\\u2015/] ?${YEAR}(?![0-9]))`, 'g'),
];

/** Every number in a text that somebody could be called with. */
export function saysNumber(plain: string): Cut[] {
  const text = NEVER.reduce((some, one) => some.replace(one, (x) => 'x'.repeat(x.length)), plain);
  const found: Cut[] = [];
  for (const pattern of NUMBERS) {
    for (const one of text.matchAll(pattern)) found.push([one.index, one.index + one[0].length]);
  }
  for (const one of text.matchAll(AFTER_WORD)) {
    const end = one.index + one[0].length;
    found.push([end - (one[1]?.length ?? 0), end]);
  }
  return found.map(([from, to]): Cut => {
    const said = text.slice(from, to);
    const isOpen = said.split('(').length > said.split(')').length;
    return [from, isOpen && text[to] === ')' ? to + 1 : to];
  });
}
