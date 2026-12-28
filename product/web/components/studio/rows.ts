import { type Item, newId } from '@hrizzup/page';

/**
 * Ten pasted lines are ten rows, and their prices are found: "Rye, heavy .... 4,80 €" is a name and a price. Whatever isn't sure stays
 * in the name, where its owner sees it.
 */
const MONEY = '(?:€|\\$|£|¥|₹|฿|kr\\.?|CHF|EUR|USD|GBP|THB|INR|zł|Kč)';
const NUMBER = '\\d{1,3}(?:[.,\\s]\\d{3})*(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?';
const PRICE = new RegExp(
  `(?:^|[\\s.·…:;,|\\-–—]+)((?:${MONEY}\\s?(?:${NUMBER})(?:\\s?(?:,-|\\.-|–))?)|(?:(?:${NUMBER})\\s?${MONEY}))\\s*$`,
  'i',
);
/** A bare number at the end is a price only behind dots, a tab or wide space, or with two places: "Flat 12" is a name. */
const BARE =
  /(?:\s*[.…·]{2,}\s*|\t+|\s{2,}|\s[-–—]\s)(\d{1,4}(?:[.,]\d{1,2})?)\s*$|\s(\d{1,4}[.,]\d{2})\s*$/;

const tidy = (text: string) =>
  text
    .replace(/\s+/g, ' ')
    .replace(/[\s.·…:;,|\-–—]+$/, '')
    .trim();

export function readRow(line: string): Pick<Item, 'name' | 'price'> | null {
  const text = line.replace(/^\s*(?:[-*•–]|\d{1,2}[.)])\s+/, '').trim();
  if (!text) return null;
  const found = PRICE.exec(text) ?? BARE.exec(text);
  const price = found?.[1] ?? found?.[2];
  const name = found && price ? tidy(text.slice(0, found.index)) : tidy(text) || text;
  // A price with no name in front of it is no price of anything.
  return found && price && name
    ? { name, price: price.trim() }
    : { name: text.replace(/\s+/g, ' ') };
}

export function readRows(text: string): Item[] {
  return text
    .split(/\r?\n/)
    .map(readRow)
    .filter((row) => row !== null)
    .map((row) => ({ id: newId('item'), ...row }));
}
