import { type ElementRecord, type Json, type PourItem, pourList, recipeOf } from '@hrizzup/shelf';

/** As much of a page as an element needs: its owner's name and facts, their lists, the light and colours around it. */
export type FramePage = {
  readonly name: string;
  readonly line?: string;
  readonly facts?: { readonly hours?: { readonly zone: string } } & {
    readonly [name: string]: unknown;
  };
  readonly lists?: readonly { readonly id: string; readonly items: readonly PourItem[] }[];
  readonly look: {
    readonly light: string;
    readonly colours: readonly string[];
    readonly hand?: string;
  };
};

const map = (value: unknown): value is { [name: string]: Json } =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** What stands in a thing, with every "from my list", "from my facts" filled in (the shared file, 3.2). */
export function finished(
  page: FramePage,
  fill: Json | undefined,
  record: Pick<ElementRecord, 'recipes'>,
): { [name: string]: Json } {
  const turn = (value: Json): Json | undefined => {
    if (Array.isArray(value)) return value.map(turn).filter((one) => one !== undefined) as Json[];
    if (!map(value)) return value;
    const from = value.$from;
    if (typeof from !== 'string') {
      const out: { [name: string]: Json } = {};
      for (const [name, one] of Object.entries(value)) {
        const done = turn(one);
        if (done !== undefined) out[name] = done;
      }
      return out;
    }
    const [where, ...rest] = from.split('/');
    if (where === 'lists') {
      const list = page.lists?.find((one) => one.id === rest[0]);
      if (!list) return undefined;
      const recipe = typeof value.as === 'string' ? recipeOf(record, value.as) : undefined;
      return recipe ? pourList(list.items, recipe) : (list.items as unknown as Json);
    }
    let at: unknown = page[where as keyof FramePage];
    for (const part of rest) at = map(at) ? at[part] : undefined;
    return at as Json | undefined;
  };
  const done = fill === undefined ? {} : turn(fill);
  return map(done) ? done : {};
}
