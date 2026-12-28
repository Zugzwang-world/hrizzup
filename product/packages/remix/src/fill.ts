import type { Field, Fields } from '@hrizzup/page';
import { isPlainObject } from './apply.ts';
import { No } from './desk.ts';
import type { Json, Obj } from './page.ts';
import { isFrom } from './settle.ts';

const entryIn = (list: readonly Json[], id: string): number =>
  list.findIndex((one) => isPlainObject(one) && one.id === id);

/** Puts one value into what a thing holds, down through its groups and entries. What isn't there isn't made up. */
export function withValue(fields: Fields, fill: Json, path: string, value: Json): Json {
  const into = (
    field: Field | undefined,
    here: Json | undefined,
    names: readonly string[],
  ): Json => {
    const [name, ...rest] = names;
    if (name === undefined) return value;
    if (Array.isArray(here) || field?.kind === 'list') {
      const all = Array.isArray(here) ? (here as readonly Json[]) : [];
      const entry = field?.kind === 'list' ? field.of : undefined;
      const n = entryIn(all, name);
      if (n < 0) throw new No('gone', `There is no entry “${name.slice(0, 24)}” in it.`);
      return all.map((one, i) => (i === n ? into(entry, one, rest) : one));
    }
    const had: Obj = isPlainObject(here) && !isFrom(here) ? here : {};
    const below =
      field?.kind === 'group' && Object.hasOwn(field.fields, name) ? field.fields[name] : undefined;
    return { ...had, [name]: into(below, had[name], rest) };
  };
  return into({ kind: 'group', fields } as Field, fill, path ? path.split('/') : []);
}

/** Takes one value out of it. */
export function without(fill: Json, path: string): Json {
  const [name, ...rest] = path.split('/') as [string, ...string[]];
  if (Array.isArray(fill)) {
    const all = fill as readonly Json[];
    const n = entryIn(all, name);
    if (n < 0) throw new No('gone', `There is no entry “${name.slice(0, 24)}” in it.`);
    return rest.length
      ? all.map((one, i) => (i === n ? without(one, rest.join('/')) : one))
      : all.filter((_, i) => i !== n);
  }
  if (!isPlainObject(fill) || fill[name] === undefined) return fill;
  const { [name]: had, ...others } = fill;
  if (!rest.length) return others;
  return { ...fill, [name]: without(had as Json, rest.join('/')) };
}

/** The place on the page that a field is filled from, if it or a group or list around it is, and what stands below that. */
export function pouredFrom(
  fill: Json,
  path: string,
): { readonly from: string; readonly below: string } | undefined {
  let here: Json | undefined = fill;
  const names = path.split('/');
  for (let n = 0; ; n++) {
    if (isFrom(here)) return { from: here.$from, below: names.slice(n).join('/') };
    const name = names[n];
    if (name === undefined) return undefined;
    if (Array.isArray(here))
      here = (here as readonly Json[])[entryIn(here as readonly Json[], name)];
    else here = isPlainObject(here) && Object.hasOwn(here, name) ? here[name] : undefined;
  }
}

/** Takes out every value that is filled from a place that isn't there any more. */
export function unjoin(fill: Json, gone: (from: string) => boolean): Json | undefined {
  if (isFrom(fill)) return gone(fill.$from) ? undefined : fill;
  if (Array.isArray(fill)) {
    return (fill as readonly Json[]).flatMap((one) => {
      const left = unjoin(one, gone);
      return left === undefined ? [] : [left];
    });
  }
  if (!isPlainObject(fill)) return fill;
  return Object.fromEntries(
    Object.entries(fill).flatMap(([name, one]) => {
      const left = one === undefined ? undefined : unjoin(one, gone);
      return left === undefined ? [] : [[name, left]];
    }),
  );
}

/** Every place on the page that something is filled from. */
export const allFrom = (fill: Json): string[] =>
  [...JSON.stringify(fill ?? null).matchAll(/"\$from":"([^"]+)"/g)].map(
    ([, path]) => path as string,
  );
