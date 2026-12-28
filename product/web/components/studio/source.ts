import type { Json, Page, Thing } from '@hrizzup/page';

/**
 * Where a value really lives. What a thing shows may come from the page's name, its facts or one of its lists (`$from`); whoever
 * changes it changes it there, and everything that shows it changes with it.
 */
const isGroup = (value: Json | undefined): value is { [key: string]: Json } =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const safe = (part: string) => part.replace(/~/g, '~0').replace(/\//g, '~1');

/** What stands at a path inside a value; lists by their items' ids. */
export function look(value: Json | undefined, path: readonly string[]): Json | undefined {
  let here: Json | undefined = value;
  for (const part of path) {
    if (Array.isArray(here)) here = here.find((one) => isGroup(one) && one.id === part);
    else if (isGroup(here)) here = here[part];
    else return undefined;
  }
  return here;
}

export type Source = {
  /** The path a step writes to. */
  at: string;
  /** What stands there now. */
  value: Json | undefined;
  /** The list, fact or name it is taken from, when it isn't the thing's own. */
  from?: string;
};

/** Follows a field of a thing (`fill/text`, `look/size`, `fill/items/i_1/name`) to where it lives. */
export function sourceOf(page: Page, thing: Thing, field: string): Source {
  const [side, ...parts] = field.split('/');
  const whole = (side === 'look' ? thing.look : thing.fill) as Json;
  let here: Json | undefined = whole;
  for (let at = 0; at <= parts.length; at += 1) {
    if (isGroup(here) && typeof here.$from === 'string') {
      const from = here.$from;
      const rest = parts.slice(at);
      const root = from.split('/');
      const list = root[0] === 'lists' && root.length === 2;
      const base = list ? `${from}/items` : from;
      const all = [...(list ? [...root, 'items'] : root), ...rest];
      return {
        at: [base, ...rest.map(safe)].join('/'),
        value: look(page as unknown as Json, all),
        from,
      };
    }
    if (at < parts.length) here = look(here, [parts[at] as string]);
  }
  return {
    at: ['things', thing.id, side, ...parts.map(safe)].join('/'),
    value: here,
  };
}

/** Every thing that shows the same list or fact, for "This also shows in …". */
export function alsoIn(page: Page, from: string, but: string): Thing[] {
  const uses = (value: Json): boolean =>
    Array.isArray(value)
      ? value.some(uses)
      : isGroup(value) &&
        (typeof value.$from === 'string'
          ? value.$from === from || value.$from.startsWith(`${from}/`)
          : Object.values(value).some(uses));
  return page.things.filter((thing) => thing.id !== but && uses(thing.fill));
}
