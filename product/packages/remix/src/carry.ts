import { at, isPlainObject } from './apply.ts';
import type { Item, Json, List, Page } from './page.ts';
import { fieldAt, firstWords, isFrom, settle, sourcesOf } from './settle.ts';
import { type Field, type Fields, isOwn, type Made, type Recipe } from './shelf.ts';

type Sort = 'list' | 'picture' | 'words' | 'link' | 'sound' | 'day' | 'drawing';
/** One thing somebody put into it, and the field it stood in. */
type Bit = {
  readonly sort: Sort;
  readonly path: string;
  /** The words, the file, the address, the list's id. */
  readonly value: string;
  /** Where it was filled from, if it was. */
  readonly from?: Json;
};
/** What a thing holds, whatever it is: the lists it is filled from, its pictures, its words, where it leads. */
export type Holds = readonly Bit[];

type Leaf = { path: string; field: Field; value: Json };

/** Every filled field of a thing, down to the single words. */
function leaves(fields: Fields, fill: Json, before = ''): Leaf[] {
  if (typeof fill !== 'object' || fill === null || Array.isArray(fill)) return [];
  const all: Leaf[] = [];
  for (const [name, value] of Object.entries(fill)) {
    const field = Object.hasOwn(fields, name) ? fields[name] : undefined;
    if (!field || value === undefined) continue;
    const path = before + name;
    if (field.kind === 'group' && !isFrom(value))
      all.push(...leaves(field.fields ?? {}, value, `${path}/`));
    else if (field.kind === 'list' && Array.isArray(value)) {
      const of = field.of as Field;
      for (const one of value) {
        if (of.kind === 'group')
          all.push(...leaves(of.fields ?? {}, one, `${path}/${(one as { id?: string }).id}/`));
        else all.push({ path: `${path}/*`, field: of, value: one });
      }
    } else all.push({ path, field, value });
  }
  return all;
}

/** All of it, the words that matter most first. */
export function holds(page: Page, record: Made, fill: Json): Holds {
  // a drawing is one thing, not a thousand numbers
  if (isOwn(record, 'ink')) {
    const { lines, picture, alt } = (fill ?? {}) as Record<string, Json>;
    return [
      ...(lines || picture
        ? [{ sort: 'drawing' as const, path: 'lines', value: 'the drawing' }]
        : []),
      ...(typeof alt === 'string' && alt
        ? [{ sort: 'words' as const, path: 'alt', value: alt }]
        : []),
    ];
  }
  if (isFrom(fill))
    return fill.$from === 'facts/song' && page.facts.song ? songBits(page.facts.song) : [];
  const main = firstWords(record.fill, record.about);
  const about = record.about.map((path) => path.replace(/^fill\./, '').replaceAll('.', '/'));
  const rank = (path: string) => {
    if (path === main) return -1;
    const n = about.indexOf(path);
    return n < 0 ? 100 : n;
  };
  const SORTS: Readonly<Record<string, Sort>> = {
    text: 'words',
    long_text: 'words',
    link: 'link',
    date: 'day',
  };
  return leaves(record.fill, fill)
    .flatMap(({ path, field, value }): Bit[] => {
      const from = isFrom(value) ? { from: value } : {};
      const list = isFrom(value) ? /^lists\/([^/]+)$/.exec(value.$from)?.[1] : undefined;
      if (list) return [{ sort: 'list', path, value: list, ...from }];
      if (isFrom(value) && value.$from === 'facts/links') {
        return (page.facts.links ?? []).map((one) => ({
          sort: 'link',
          path,
          value: one.to,
          ...from,
        }));
      }
      const got = isFrom(value) ? at(page, value.$from) : value;
      if ((typeof got !== 'string' && typeof got !== 'number') || got === '') return [];
      const sort =
        field.kind === 'file' ? (field.of === 'sound' ? 'sound' : 'picture') : SORTS[field.kind];
      return sort ? [{ sort, path, value: String(got), ...from }] : [];
    })
    .sort((a, b) => rank(a.path) - rank(b.path));
}
const songBits = (song: NonNullable<Page['facts']['song']>): Bit[] => [
  { sort: 'words', path: 'title', value: song.title },
  { sort: 'link', path: 'link', value: song.link },
  ...(song.by ? [{ sort: 'words' as const, path: 'by', value: song.by }] : []),
  ...(song.cover ? [{ sort: 'picture' as const, path: 'cover', value: song.cover }] : []),
];

/** Sets a value deep inside a fill, making the groups on the way. */
function place(fill: Record<string, Json>, path: string, value: Json): void {
  const names = path.split('/');
  const last = names.pop() as string;
  let here = fill;
  for (const name of names) {
    const there = here[name];
    here[name] =
      typeof there === 'object' && there !== null && !Array.isArray(there) ? { ...there } : {};
    here = here[name] as Record<string, Json>;
  }
  here[last] = value;
}
const filled = (fill: Json, path: string) => at(fill, path) !== undefined;

const SMALLEST = { list: 1 } as const;

/** Whether a list can go into something: enough entries, and what its recipe needs on most of them. */
export function fits(items: readonly Item[], recipe: Recipe): boolean {
  if (items.length < (recipe.least ?? SMALLEST.list)) return false;
  const seen = items.slice(0, recipe.most ?? 60);
  return (recipe.needs ?? []).every(
    (need) =>
      seen.filter(
        (item) => item[need as keyof Item] !== undefined && item[need as keyof Item] !== '',
      ).length >= Math.ceil(seen.length * 0.7),
  );
}

/** Where a list goes in: our own list takes it as it is, an album its photos, an element through its recipes. */
export function listInto(
  record: Made,
  list: List,
  as?: string,
): { path: string; value: Json } | undefined {
  const recipes = (record.recipes ?? []).filter(
    (one) => one.takes === 'list' && (!as || one.as === as || one.to === as),
  );
  const recipe = recipes.find((one) => fits(list.items, one)) ?? (as ? recipes[0] : undefined);
  if (recipe) return { path: recipe.to, value: { $from: `lists/${list.id}`, as: recipe.as } };
  if (isOwn(record, 'list'))
    return { path: 'items', value: { $from: `lists/${list.id}`, as: 'own' } };
  const pictures = list.items.filter((one) => one.picture);
  if (isOwn(record, 'pictures') && pictures.length) {
    return {
      path: 'pictures',
      value: pictures.map(({ id, picture, name }) => ({
        id,
        picture: picture as string,
        says: name,
      })),
    };
  }
  return undefined;
}

/** The first field, going down, that takes this kind of value. */
export function fieldFor(
  fields: Fields,
  wants: (field: Field) => boolean,
  before = '',
): string | undefined {
  for (const [name, field] of Object.entries(fields)) {
    if (wants(field)) return before + name;
    if (field.kind === 'group' && field.fields) {
      const deep = fieldFor(field.fields, wants, `${before}${name}/`);
      if (deep) return deep;
    }
  }
  return undefined;
}
const picturely = (field: Field) =>
  field.kind === 'file' && (field.of === 'picture' || field.of === 'cut');
const manyPictures = (field: Field) => field.kind === 'list' && picturesIn(field) !== undefined;
/** In a list of photos: the name each photo stands under, or "" when the list holds nothing but photos. */
function picturesIn(field: Field): string | undefined {
  const of = field.of as Field;
  if (picturely(of)) return '';
  if (of.kind !== 'group') return undefined;
  return Object.entries(of.fields ?? {}).find(([, one]) => picturely(one))?.[0];
}

/** Where a photo goes in: through a recipe, into the first place for one, or as the next of several. */
export function pictureInto(
  record: Made,
  file: string,
  fill: Json,
  as?: string,
): { path: string; value: Json } | undefined {
  const named = as ? fieldAt(record.fill, as) : undefined;
  const recipe = record.recipes?.find(
    (one) => one.takes === 'picture' && (!as || one.as === as || one.to === as),
  );
  const path =
    named && as
      ? as
      : (recipe?.to ?? fieldFor(record.fill, picturely) ?? fieldFor(record.fill, manyPictures));
  const field = path ? fieldAt(record.fill, path) : undefined;
  if (!path || !field) return undefined;
  if (picturely(field)) return { path, value: file };
  if (field.kind !== 'list') return undefined;
  const name = picturesIn(field);
  if (name === undefined) return undefined;
  const now = at(fill, path);
  const had = Array.isArray(now) ? (now as Json[]) : [];
  if (JSON.stringify(had).includes(`"${file}"`)) return undefined;
  const next: Json = name === '' ? file : { id: `i${file.slice(2, 22)}`, [name]: file };
  return { path, value: [...had, next].slice(-(field.max ?? 60)) };
}

/** What found no place, as people would say it. */
export function sayLost(page: Page, bit: Bit): string {
  if (bit.sort === 'list')
    return `the list “${page.lists.find((one) => one.id === bit.value)?.name}”`;
  if (bit.sort === 'picture') return 'a photo';
  if (bit.sort === 'sound') return 'the recording';
  if (bit.sort === 'drawing') return 'the drawing';
  if (bit.sort === 'link') return `the link to ${bit.value.slice(0, 60)}`;
  const text = bit.value.replace(/\s+/g, ' ');
  return `“${text.length > 60 ? `${text.slice(0, 57).trim()}…` : text}”`;
}

/**
 * Fills something new with everything the old one held. Whatever finds no place is told, so nobody loses words without
 * noticing.
 */
export function carry(
  page: Page,
  old: Made,
  fill: Json,
  next: Made,
): { fill: Record<string, Json>; lost: string[] } {
  const into: Record<string, Json> = {};
  const left = new Set(holds(page, old, fill));
  const take = (bit: Bit, path: string, value: Json) => {
    place(into, path, value);
    left.delete(bit);
  };
  const of = (sort: Sort) => [...left].filter((bit) => bit.sort === sort);
  const sources = sourcesOf(page, next);

  // the same field on both sides keeps what it had
  const same = old.key.split('/')[0] === next.key.split('/')[0];
  if (same && isPlainObject(fill) && !isFrom(fill)) {
    for (const [name, value] of Object.entries(fill)) {
      const [a, b] = [old.fill[name], next.fill[name]];
      if (!a || !b || a.kind !== b.kind || value === undefined || isFrom(value)) continue;
      const got = settle(b, value, name, sources);
      if (!('ok' in got)) continue;
      into[name] = got.ok;
      for (const bit of left)
        if (bit.path === name || bit.path.startsWith(`${name}/`)) left.delete(bit);
    }
  }
  const homeless: List[] = [];
  for (const bit of of('list')) {
    const list = page.lists.find((one) => one.id === bit.value);
    const to = list && listInto(next, list);
    if (to && !filled(into, to.path)) take(bit, to.path, to.value);
    else if (list) homeless.push(list);
  }
  // our own facts and people come with the page, whatever stood there before
  const holdsNothing = isOwn(next, 'facts') || isOwn(next, 'met');
  if (!holdsNothing) {
    for (const bit of of('picture')) {
      const to = pictureInto(next, bit.value, into);
      if (to && (Array.isArray(to.value) || !filled(into, to.path))) take(bit, to.path, to.value);
    }
    // a list that goes nowhere still has its photos
    if (!Object.keys(into).length) {
      const photo = homeless.flatMap((list) => list.items.flatMap((one) => one.picture ?? []))[0];
      const to = photo ? pictureInto(next, photo, into) : undefined;
      if (to) place(into, to.path, to.value);
    }
    const one = (sort: Sort, wants: (field: Field) => boolean) => {
      for (const bit of of(sort)) {
        const path = fieldFor(next.fill, (field) => wants(field));
        if (path && !filled(into, path)) take(bit, path, bit.value);
      }
    };
    one('link', (field) => field.kind === 'link');
    one('sound', (field) => field.kind === 'file' && field.of === 'sound');
    one('day', (field) => field.kind === 'date');
  }
  // the words: the most important ones into the most important place that is big enough for them
  const main = firstWords(next.fill, next.about);
  const places = [
    ...(main ? [main] : []),
    ...next.about
      .filter((path) => path.startsWith('fill.') && !path.includes('*'))
      .map((path) => path.slice(5).replaceAll('.', '/')),
  ].filter(
    (path, n, all) =>
      all.indexOf(path) === n &&
      ['text', 'long_text'].includes(fieldAt(next.fill, path)?.kind ?? ''),
  );
  for (const bit of of('words')) {
    for (const path of places) {
      if (filled(into, path)) continue;
      const got = settle(fieldAt(next.fill, path) as Field, bit.from ?? bit.value, path, sources);
      if (!('ok' in got)) continue;
      take(bit, path, got.ok);
      break;
    }
  }
  return { fill: into, lost: [...left].map((bit) => sayLost(page, bit)) };
}

/** What still has to be filled before a visitor sees it, as its own questions. */
export function missing(record: Made, fill: Json): { path: string; ask: string }[] {
  return record.starts.flatMap((dotted) => {
    const path = dotted.replaceAll('.', '/');
    if (isFrom(fill)) return [];
    const value = at(fill, path);
    const field = fieldAt(record.fill, path);
    const empty =
      value === undefined || value === '' || (Array.isArray(value) && value.length === 0);
    // a choice or a number has an answer of its own already
    if (!empty || !field || field.default !== undefined) return [];
    return [{ path, ask: field.ask ?? field.label ?? path }];
  });
}
