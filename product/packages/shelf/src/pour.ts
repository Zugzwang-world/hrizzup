import type { ElementRecord, From, Json, Recipe } from './types.ts';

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

/** Words that are too long end at a word, never in the middle of one, unless one word alone is too long. */
export function shorten(words: string, most: number): string {
  const all = [...words.trim()];
  if (all.length <= most) return words.trim();
  const cut = all.slice(0, most + 1).join('');
  const at = cut.search(/\s+\S*$/);
  const kept = (at > most * 0.4 ? cut.slice(0, at) : all.slice(0, most).join('')).trim();
  return kept.replace(/[\s,;:.–-]+$/, '');
}

const HALVES = /\b(1[0-2]|0?[1-9])(?:[:.]([0-5]\d))?\s*(am|pm)\b/i;
const WHOLE = /\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/;

/** "from 7:30", "half seven", "4 pm" → "07:30", none, "16:00". */
export function timeIn(words: string): string | undefined {
  const half = HALVES.exec(words);
  if (half) {
    const hour = (Number(half[1]) % 12) + (half[3]?.toLowerCase() === 'pm' ? 12 : 0);
    return `${String(hour).padStart(2, '0')}:${half[2] ?? '00'}`;
  }
  const whole = WHOLE.exec(words);
  return whole ? `${whole[1]?.padStart(2, '0')}:${whole[2]}` : undefined;
}

function valueFor(item: PourItem, from: From): Json | undefined {
  const rule = typeof from === 'string' ? { of: from } : from;
  const one = (field: string) => item[field as keyof PourItem];
  const raw =
    typeof rule.of === 'string'
      ? one(rule.of)
      : rule.of
          .map(one)
          .filter((part) => part !== undefined && part !== '')
          .join(('join' in rule && rule.join) || ', ');
  const none = raw === undefined || raw === '';
  const fallback = 'else' in rule ? rule.else : undefined;
  if (none) return fallback;
  const as = 'as' in rule ? rule.as : undefined;
  if (as === 'upper') return String(raw).toUpperCase();
  if (as === 'lower') return String(raw).toLowerCase();
  if (as === 'time') return timeIn(String(raw)) ?? fallback;
  if (as === 'number') {
    const found = /-?\d+(?:[.,]\d+)?/.exec(String(raw));
    return found ? Number(found[0].replace(',', '.')) : fallback;
  }
  if (as === 'one') return [raw];
  if (as === 'short') return shorten(String(raw), 24);
  return raw;
}

/** Turns a person's list into the list this element reads. Every entry keeps the person's `id`, so a link can hide it. */
export function pourList(items: readonly PourItem[], recipe: Recipe): Json[] {
  const most = recipe.most ?? 60;
  return items.slice(0, most).map((item, index) => {
    const one: Record<string, Json> = { id: item.id };
    if (item.off) one.off = true;
    for (const [field, values] of Object.entries(recipe.vary ?? {})) {
      const value = values[index % values.length];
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

/** Can this list go into this element, and if not, why? Plain enough to be shown. */
export function takes(
  items: readonly PourItem[],
  recipe: Recipe,
): { ok: true; left: number } | { ok: false; why: 'few' | 'needs'; needs?: string } {
  if (items.length < (recipe.least ?? 1)) return { ok: false, why: 'few' };
  const seen = items.slice(0, recipe.most ?? 60);
  for (const need of recipe.needs ?? []) {
    const have = seen.filter((item) => item[need] !== undefined && item[need] !== '').length;
    if (have < Math.ceil(seen.length * 0.7)) return { ok: false, why: 'needs', needs: need };
  }
  return { ok: true, left: Math.max(0, items.length - (recipe.most ?? 60)) };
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
  return {
    ...recipe.also,
    ...(name === undefined ? { [group]: value } : { [group]: { [name]: value } }),
  };
}

/** The whole fill for one list: `{ board: [...] }`. A list that doesn't fit gives nothing. */
export function pour(
  items: readonly PourItem[],
  record: Pick<ElementRecord, 'recipes'>,
  as?: string,
): { [field: string]: Json } {
  const recipe = as
    ? recipeOf(record, as)
    : record.recipes?.find((one) => one.takes === 'list' && takes(items, one).ok);
  return recipe ? pourInto(recipe, items) : {};
}
