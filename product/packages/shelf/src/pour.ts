import { sortOf } from './sort.ts';
import type { ElementRecord, From, Json, Recipe, Sort } from './types.ts';

/** One entry of a person's list (`Item` of `@hrizzup/page`), as far as pouring cares. */
export type PourItem = {
  readonly id: string;
  readonly name: string;
  readonly note?: string;
  readonly price?: string;
  readonly when?: string;
  readonly count?: number;
  readonly picture?: string;
  readonly sound?: string;
  readonly link?: string;
  readonly off?: boolean;
};

const LETTERS = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
/** Words nobody ends on: "Bread with the…" says less than "Bread…". */
const LITTLE = /(?:^|\s)(?:an?|the|by|with|to|of|and|for|in|on|at)$/i;
const LOOSE = /[\s,;:.&/([–—-]+$/;
const tidy = (words: string) => words.replace(LOOSE, '');

/**
 * Words that are too long end in "…", at a word where they can: never inside an emoji or a letter with its marks, never on "the" or
 * "with". The "…" counts as one of the `most` letters.
 */
export function shorten(words: string, most: number): string {
  const whole = words.trim();
  if (whole.length <= most) return whole;
  const all = Array.from(LETTERS.segment(whole), (one) => one.segment);
  if (all.length <= most) return whole;
  const room = Math.max(0, most - 1);
  // after the last word that fits, unless that stands so early that hardly anything would be left
  let end = room;
  while (end > room * 0.4 && all[end]?.trim() !== '') end -= 1;
  let kept = end > room * 0.4 ? tidy(all.slice(0, end).join('')) : '';
  while (LITTLE.test(kept)) kept = tidy(kept.replace(LITTLE, ''));
  return `${kept || tidy(all.slice(0, room).join(''))}…`;
}

const HOUR = '(1[0-2]|0?[1-9])(?:[:.]([0-5]\\d))?';
const HALF = '([ap])(?:\\.\\s?)?m\\b';
/** "7:30 p.m.", and "7-9 pm" or "7 to 9 pm", where the "pm" at the end counts for the start too. */
const HALVES = new RegExp(
  `(?<!\\d[-./:]?)${HOUR}\\s*(?:${HALF}|(?:-|–|—|to|till|until)\\s*${HOUR}\\s*${HALF})`,
  'i',
);
/** "19:30", "19.30"; never a piece of a date ("12.10.2027", "12.10."). */
const WHOLE =
  /(?<!\d[-./:]?)([01]?\d|2[0-3])(?::([0-5]\d)(?!\d)|\.([0-5]\d)(?!\d|\.\d)(?!(?<=\.(?:0[1-9]|1[0-2]))\.))/;

/** When it starts: "from 7:30", "half seven", "4 pm", "7-9 pm" → "07:30", none, "16:00", "19:00". */
export function timeIn(words: string): string | undefined {
  const half = HALVES.exec(words);
  const whole = WHOLE.exec(words);
  const two = (hour: number, minutes = '00') => `${String(hour).padStart(2, '0')}:${minutes}`;
  if (half && (!whole || half.index <= whole.index)) {
    const [, hour, minutes, own, last, , end] = half;
    const start = Number(hour) % 12;
    let afternoon = (own ?? end)?.toLowerCase() === 'p';
    // "11-2 pm" starts before noon
    if (own === undefined && start > Number(last) % 12) afternoon = !afternoon;
    return two(start + (afternoon ? 12 : 0), minutes);
  }
  return whole ? two(Number(whole[1]), whole[2] ?? whole[3]) : undefined;
}

const AMOUNT = /(?:(?<![\p{L}\d])-)?(?:\d+(?:['’]\d{3}(?!\d))*(?:[.,]\d+)*|(?<![\p{L}\d])[.,]\d+)/u;

/** The first number in the words, however people write it: "€1,250.00", "1.250,00", "4,50", ".50". */
export function numberIn(words: string): number | undefined {
  const found = AMOUNT.exec(words)?.[0].replace(/['’]/g, '');
  if (!found) return undefined;
  const sign = found.startsWith('-') ? -1 : 1;
  const [first = '', ...more] = found.replace('-', '').split(/[.,]/);
  const marks = found.replace(/[-\d]/g, '');
  const mark = marks.at(-1);
  // "1,200" and "1.250.000": groups of three are thousands. A last mark that differs from those before it begins the decimals
  const grouped = (parts: readonly string[]) =>
    /^[1-9]\d{0,2}$/.test(first) && parts.every((one) => one.length === 3);
  const mixed = [...marks].some((one) => one !== mark);
  const thousands = mixed ? more.slice(0, -1) : more;
  if (thousands.length > 0 && grouped(thousands)) {
    const rest = mixed ? `.${more.at(-1)}` : '';
    return sign * Number(`${first}${thousands.join('')}${rest}`);
  }
  return sign * Number(`${first || 0}.${more[0] ?? 0}`);
}

const MONEY = '(?:\\p{Sc}|[a-z]{2,3}\\.?|baht|euros?|dollars?|pounds?)';
/** "0", "€0", "0.00", "0,-", "0 kr": a price that says nothing but nothing. */
const NOTHING = new RegExp(`^${MONEY}?\\s*0+(?:[.,](?:0+|-+|–))?\\s*${MONEY}?$`, 'iu');
const BARE = /^-?[\d.,'’\s]+$/;

/** What an item says in one field. A price of nothing is said, not counted. */
function said(item: PourItem, field: string, counts = false): Json | undefined {
  const value = item[field as keyof PourItem];
  if (value === '') return undefined;
  return field === 'price' && !counts && NOTHING.test(String(value).trim()) ? 'free' : value;
}

function valueFor(item: PourItem, from: From): Json | undefined {
  const rule = typeof from === 'string' ? { of: from } : from;
  const as = 'as' in rule ? rule.as : undefined;
  const raw =
    typeof rule.of === 'string'
      ? said(item, rule.of, as === 'number')
      : rule.of
          .map((field) => ({ field, value: said(item, field) }))
          .filter(({ value }) => value !== undefined)
          // among other words, a price without its currency or a bare count is only a number nobody understands
          .filter(({ field, value }) => !/^(price|count)$/.test(field) || !BARE.test(String(value)))
          .map(({ value }) => value)
          .join(('join' in rule && rule.join) || ', ');
  const fallback = 'else' in rule ? rule.else : undefined;
  if (raw === undefined || raw === '') return fallback;
  if (as === 'upper') return String(raw).toUpperCase();
  if (as === 'lower') return String(raw).toLowerCase();
  if (as === 'time') return timeIn(String(raw)) ?? fallback;
  if (as === 'number') return typeof raw === 'number' ? raw : (numberIn(String(raw)) ?? fallback);
  if (as === 'one') return [raw];
  if (as === 'short') return shorten(String(raw), 24);
  return raw;
}

/** The same number for the same words, everywhere and always (FNV-1a, stirred once more so that near words lie far apart). */
function hash(words: string): number {
  let sum = 0x811c9dc5;
  for (let i = 0; i < words.length; i += 1) sum = Math.imul(sum ^ words.charCodeAt(i), 0x01000193);
  sum = Math.imul(sum ^ (sum >>> 16), 0x85ebca6b);
  sum = Math.imul(sum ^ (sum >>> 13), 0xc2b2ae35);
  return (sum ^ (sum >>> 16)) >>> 0;
}

/**
 * Which of `many` pictures each item gets. Every id has an order of its own in which it would take them, and gets the first that no
 * earlier item has; only when all are used does one come twice. So it hangs on the id and not on the place: one more at the end moves
 * nobody, and when the first is hidden most keep theirs.
 */
function slots(items: readonly PourItem[], many: number): number[] {
  const used = new Array<number>(many).fill(0);
  return items.map((item, index) => {
    const round = Math.floor(index / many);
    let best = 0;
    let least = Number.POSITIVE_INFINITY;
    for (const [at, times] of used.entries()) {
      const wish = times > round ? Number.POSITIVE_INFINITY : hash(`${item.id}/${at}`);
      if (wish < least) [best, least] = [at, wish];
    }
    used[best] = (used[best] ?? 0) + 1;
    return best;
  });
}

/** Turns a person's list into the list this element reads. Every entry keeps the person's `id`, so a link can hide it. */
export function pourList(items: readonly PourItem[], recipe: Recipe): Json[] {
  const poured = items.slice(0, recipe.most ?? 60);
  const vary = Object.entries(recipe.vary ?? {}).map(
    ([field, values]) => [field, values, slots(poured, values.length)] as const,
  );
  return poured.map((item, index) => {
    const one: Record<string, Json> = { id: item.id };
    if (item.off) one.off = true;
    for (const [field, values, places] of vary) {
      const value = values[places[index] ?? 0];
      if (value !== undefined) one[field] = value;
    }
    for (const [field, value] of Object.entries(recipe.set ?? {})) one[field] = value;
    for (const [field, from] of Object.entries(recipe.map ?? {})) {
      const value = valueFor(item, from);
      if (value === undefined) continue;
      const long = recipe.long?.[field];
      one[field] = typeof value === 'string' && long ? shorten(value, long) : value;
    }
    return one;
  });
}

export function recipeOf(record: Pick<ElementRecord, 'recipes'>, as: string): Recipe | undefined {
  return record.recipes?.find((recipe) => recipe.as === as);
}

/**
 * Can this list go into this element, and if not, why? Plain enough to be shown. `sort` is what the list is about (`sortOf`): a
 * recipe that names its sorts takes no other, and none that isn't known.
 */
export function takes(
  items: readonly PourItem[],
  recipe: Recipe,
  sort?: Sort,
): { ok: true; left: number } | { ok: false; why: 'few' | 'needs' | 'sort'; needs?: string } {
  if (recipe.sorts && !(sort && recipe.sorts.includes(sort))) return { ok: false, why: 'sort' };
  if (items.length < (recipe.least ?? 1)) return { ok: false, why: 'few' };
  const seen = items.slice(0, recipe.most ?? 60);
  for (const need of recipe.needs ?? []) {
    const have = seen.filter((item) => item[need] !== undefined && item[need] !== '').length;
    if (have < Math.ceil(seen.length * 0.7)) return { ok: false, why: 'needs', needs: need };
  }
  return { ok: true, left: Math.max(0, items.length - (recipe.most ?? 60)) };
}

const isGroup = (value: Json | undefined): value is { readonly [name: string]: Json } =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** `under` where `over` says nothing: what makes way for something never takes the place of it. */
export function laidUnder(under: Json, over: Json | undefined): Json {
  if (over === undefined || over === null) return structuredClone(under);
  if (!isGroup(under) || !isGroup(over)) return over;
  const out: { [name: string]: Json } = { ...over };
  for (const [name, one] of Object.entries(under)) out[name] = laidUnder(one, over[name]);
  return out;
}

/** One thing a person has (a line, a picture, a sound, a link) or a list of things, laid where the recipe says. */
export function pourInto(
  recipe: Recipe,
  given: Json | readonly PourItem[] | undefined,
): { [field: string]: Json } {
  if (given === undefined || given === null || given === '') return {};
  const [group, name] = recipe.to.split('/') as [string, string?];
  let value: Json;
  if (Array.isArray(given)) value = pourList(given as readonly PourItem[], recipe);
  else if (typeof given === 'string' && name !== undefined && recipe.long?.[name])
    value = shorten(given, recipe.long[name]);
  else value = given as Json;
  const poured = { [group]: name === undefined ? value : { [name]: value } };
  return laidUnder(recipe.also ?? {}, poured) as { [field: string]: Json };
}

/** The whole fill for one list: `{ board: [...] }`. A list that doesn't fit, or a recipe there is none of, gives nothing. */
export function pour(
  items: readonly PourItem[],
  record: Pick<ElementRecord, 'recipes'>,
  as?: string,
  sort: Sort | undefined = sortOf({ name: '', items }),
): { [field: string]: Json } {
  const recipe = as
    ? recipeOf(record, as)
    : record.recipes?.find((one) => one.takes === 'list' && takes(items, one, sort).ok);
  return recipe ? pourInto(recipe, items) : {};
}
