import type { ElementRecord, Field } from './types.ts';

/**
 * A link can switch off every price, and every way to reach somebody. Which fields of an element those are stands here, as paths
 * (`offers/…/was`): whatever is called `price` or `phone`, what a recipe fills from a price, and those below, which say it in other
 * words. `kept-back.test.ts` reads every question of every record, so a new element that asks for either can't be forgotten.
 */
export type KeptBack = 'prices' | 'reach';

const NAMED: { readonly [name: string]: KeptBack } = {
  price: 'prices',
  phone: 'reach',
  tel: 'reach',
  mail: 'reach',
};

const TOO: { readonly [key: string]: { readonly [path: string]: KeptBack } } = {
  'core/window': { address: 'reach', map: 'reach' },
  'small/before-i-came': { 'prices/*/ask': 'prices', 'prices/*/rate': 'prices' },
  'small/bell-plate': { 'ways/*/to': 'reach' },
  'small/everything-on-offer': { 'offers/*/was': 'prices' },
  'small/order-by-number': { 'words/foot': 'reach' },
  'small/page-of-flat-52': { 'words/place': 'reach', 'words/under': 'reach' },
  'small/set-list': { 'money/*/much': 'prices' },
  'small/what-should-it-say': { 'numbers/third': 'prices', 'words/bring': 'prices' },
  'small/whats-in-my-bag': { 'things/*/value': 'prices' },
  'small/whos-awake': { 'people/*/write': 'reach' },
  'small/will-it-fit': { 'numbers/petrol': 'prices', 'numbers/rate': 'prices' },
};

/** Every field of an element, by its path, with what it asks for. */
export function fieldsOf(record: Pick<ElementRecord, 'fill'>): [path: string, field: Field][] {
  const walk = (path: string, field: Field): [string, Field][] => {
    if (field.kind === 'list') return [[path, field], ...walk(`${path}/*`, field.of)];
    if (field.kind !== 'group') return [[path, field]];
    return Object.entries(field.fields).flatMap(([name, one]) => walk(`${path}/${name}`, one));
  };
  return Object.entries(record.fill).flatMap(([name, field]) => walk(name, field));
}

/** The paths of an element's fields that hold a price, or a way to reach somebody. */
export function keptBackIn(
  record: Pick<ElementRecord, 'key' | 'fill' | 'recipes'>,
  what: KeptBack,
): Set<string> {
  const out = new Set<string>();
  for (const [path] of fieldsOf(record)) {
    const name = path.slice(path.lastIndexOf('/') + 1);
    if ((TOO[record.key]?.[path] ?? NAMED[name]) === what) out.add(path);
  }
  if (what !== 'prices') return out;
  for (const recipe of record.recipes ?? []) {
    for (const [field, from] of Object.entries(recipe.map ?? {})) {
      const of = typeof from === 'string' ? from : from.of;
      if ([of].flat().every((one) => one === 'price')) out.add(`${recipe.to}/*/${field}`);
    }
  }
  return out;
}
