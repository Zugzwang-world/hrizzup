import type { ElementRecord, Field, Fields, Recipe } from '@hrizzup/page';
import { type PourItem, pourList, sortOf, takes } from '@hrizzup/shelf';
import { at, isPlainObject } from './apply.ts';
import { type Bit, holds, isAlt, type Sort, sayAll, shows, unkept } from './holds.ts';
import type { Json, List, Page } from './page.ts';
import { isOwn } from './record.ts';
import { fieldAt, firstWords, isFrom, settle, sourcesOf } from './settle.ts';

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

/**
 * Whether these entries fit in at all. A recipe may name what a list should be about (songs, what is sold): that is for what we
 * suggest. Somebody who lays their bread on the song board has their reasons.
 */
const canTake = (items: readonly PourItem[], { sorts: _, ...recipe }: Recipe): boolean =>
  takes(items, recipe).ok;

/** Where something goes in, and what stands there then. */
export type WayIn = { readonly path: string; readonly value: Json };

/** Every way a list can go in: an element through its recipes, our own list as it is, an album its photos. */
export function listWays(record: ElementRecord, list: List, as?: string): WayIn[] {
  const recipes = (record.recipes ?? []).filter(
    (one) => one.takes === 'list' && (!as || one.as === as || one.to === as),
  );
  const sort = sortOf(list);
  const suits = (one: Recipe) => Number(takes(list.items, one, sort).ok);
  const ways = recipes
    .filter((one) => as || canTake(list.items, one))
    .sort((a, b) => suits(b) - suits(a))
    .map((one) => ({ path: one.to, value: { $from: `lists/${list.id}`, as: one.as } }));
  if (ways.length) return ways;
  if (isOwn(record, 'list'))
    return [{ path: 'items', value: { $from: `lists/${list.id}`, as: 'own' } }];
  const pictures = list.items.filter((one) => one.picture);
  if (isOwn(record, 'pictures') && pictures.length) {
    return [
      {
        path: 'pictures',
        value: pictures.map(({ id, picture, name }) => ({
          id,
          picture: picture as string,
          says: name,
        })),
      },
    ];
  }
  return [];
}

/** The first field, going down, that takes this kind of value. */
const fieldFor = (fields: Fields, wants: (field: Field) => boolean): string | undefined =>
  fieldsFor(fields, wants)[0];
export function fieldsFor(fields: Fields, wants: (field: Field) => boolean, before = ''): string[] {
  return Object.entries(fields).flatMap(([name, field]) => {
    if (wants(field)) return [before + name];
    return field.kind === 'group' ? fieldsFor(field.fields, wants, `${before}${name}/`) : [];
  });
}
export type FileSort = 'picture' | 'cut' | 'ink' | 'sound' | 'model';
/** A place for a file of this kind. A photo has a ground, so it isn't laid where something cut out belongs. */
const holdsFile =
  (sort: FileSort | undefined) =>
  (field: Field): boolean =>
    field.kind === 'file' &&
    (sort === undefined
      ? field.of === 'picture' || field.of === 'cut'
      : field.of === sort || (sort === 'cut' && field.of === 'picture'));
/** In a list of photos: the name each photo stands under, or "" when the list holds nothing but photos. */
function placeInEntry(field: Field, wants: (field: Field) => boolean): string | undefined {
  if (field.kind !== 'list') return undefined;
  const { of } = field;
  if (wants(of)) return '';
  if (of.kind !== 'group') return undefined;
  return Object.entries(of.fields).find(([, one]) => wants(one))?.[0];
}

/** Every way a file can go in, the best first: where its recipe says, into a free place, as the next of several. */
export function fileWays(
  record: ElementRecord,
  file: string,
  fill: Json,
  { as, sort }: { as?: string | undefined; sort?: FileSort | undefined } = {},
): WayIn[] {
  const wants = holdsFile(sort);
  const recipes = (record.recipes ?? []).filter(
    (one) =>
      (one.takes === (sort ?? 'picture') ||
        (sort === 'cut' && one.takes === 'picture') ||
        (sort !== 'sound' && one.takes === 'pictures')) &&
      (!as || one.as === as || one.to === as),
  );
  const paths = [
    ...(as && fieldAt(record.fill, as) ? [as] : []),
    ...recipes.map((one) => one.to),
    ...(as
      ? []
      : fieldsFor(record.fill, (one) => wants(one) || placeInEntry(one, wants) !== undefined)),
  ];
  const ways = [...new Set(paths)].flatMap((path): (WayIn & { taken: boolean })[] => {
    const field = fieldAt(record.fill, path);
    if (!field) return [];
    const now = at(fill, path);
    const taken = now !== undefined && now !== '';
    if (wants(field)) return now === file ? [] : [{ path, value: file, taken }];
    const name = placeInEntry(field, wants);
    // a list filled from one of the person's lists is changed there
    if (field.kind !== 'list' || name === undefined || isFrom(now)) return [];
    const had = Array.isArray(now) ? now : [];
    if (JSON.stringify(had).includes(`"${file}"`)) return [];
    const recipe = recipes.find((one) => one.to === path && one.takes === 'pictures');
    const next = name === '' ? file : entryFor(field.of, file, name, had.length, recipe);
    // a full one takes no more: nothing falls out at the other end
    return had.length < field.max ? [{ path, value: [...had, next], taken: false }] : [];
  });
  return ways
    .sort((a, b) => Number(a.taken) - Number(b.taken))
    .map(({ path, value }) => ({ path, value }));
}

/** One more photo in an element's list, with what its recipe gives the entry at that place, as far as a page may say it. */
function entryFor(
  of: Field,
  file: string,
  name: string,
  place: number,
  recipe: Recipe | undefined,
): Json {
  const id = `i${file.slice(2, 18)}`;
  const items = Array.from({ length: place + 1 }, () => ({ id, name: '', picture: file }));
  const given = recipe && entries(of, items, { ...recipe, most: place + 1 }).at(-1);
  return { ...(isPlainObject(given) ? given : {}), id, [name]: file };
}

/** Entries as a recipe makes them, with nothing in them that the element doesn't list as a person's to change. */
function entries(of: Field, items: readonly PourItem[], recipe: Recipe): Json[] {
  return pourList(items, recipe).flatMap((one) => {
    if (!isPlainObject(one) || of.kind !== 'group') return [];
    const known = Object.entries(one).filter(([name, value]) => {
      const field = Object.hasOwn(of.fields, name) ? of.fields[name] : undefined;
      return name === 'id' || (field && value !== '' && 'ok' in settle(field, value));
    });
    return [Object.fromEntries(known)];
  });
}

/** Their links as an element shows them. A list of links isn't joined to an element, so they are written into it. */
export function linksInto(record: ElementRecord, links: Page['facts']['links']): WayIn | undefined {
  const recipe = record.recipes?.find((one) => one.takes === 'links');
  const field = recipe && fieldAt(record.fill, recipe.to);
  if (!recipe || field?.kind !== 'list' || !links?.length) return undefined;
  const items = links.map(({ id, to, says }) => ({ id, name: says, link: to }));
  const value = entries(field.of, items.slice(0, field.max), recipe);
  return value.length >= (recipe.least ?? 1) ? { path: recipe.to, value } : undefined;
}

/** Words as pieces: whole under one name, line by line, or sentence by sentence. The first that keeps every word is taken. */
function inPieces(words: readonly string[]): PourItem[][] {
  const [first = '', ...more] = words;
  if (!first) return [];
  const id = (n: number) => `i${n + 1}`;
  const note = more.join('\n');
  const lines = first
    .split(/\n+/)
    .map((one) => one.trim())
    .filter(Boolean);
  const sentences = first
    .split(/(?<=[.!?…])\s+/)
    .map((one) => one.trim())
    .filter(Boolean);
  const [opening = '', ...rest] = sentences;
  const after = [rest.join(' '), note].filter(Boolean).join('\n');
  return [
    ...(lines.length > 1 && !note ? [lines.map((name, n) => ({ id: id(n), name }))] : []),
    [{ id: id(0), name: first, ...(note ? { note } : {}) }],
    ...(rest.length ? [[{ id: id(0), name: opening, note: after }]] : []),
    ...(rest.length && !note ? [sentences.map((name, n) => ({ id: id(n), name }))] : []),
    [{ id: id(0), name: '', note: [first, note].filter(Boolean).join('\n') }],
  ];
}

/** What already lies in entries (photos with their lines, links with their names) stays together, entry by entry. */
function oneByOne(old: ElementRecord, bits: readonly Bit[]): PourItem[] {
  const entries = new Map<string, Bit[]>();
  for (const bit of bits) {
    const [, entry, list] = /^((.+)\/[^/]+)\/[^/]+$/.exec(bit.path) ?? [];
    // something beside the entries has no place among them
    if (!entry || !list || fieldAt(old.fill, list)?.kind !== 'list') return [];
    entries.set(entry, [...(entries.get(entry) ?? []), bit]);
  }
  return [...entries.values()].map((all, n): PourItem => {
    const of = (sort: Sort) =>
      all.filter((bit) => bit.sort === sort && !isAlt(bit)).map((bit) => bit.value);
    const [name = '', ...note] = of('words');
    const [[link], [picture]] = [of('link'), of('picture')];
    return {
      id: `i${n + 1}`,
      name,
      ...(note.length ? { note: note.join('\n') } : {}),
      ...(link ? { link } : {}),
      ...(picture ? { picture } : {}),
    };
  });
}

/**
 * What a thing holds, as the entry (or entries) of an element's own list: a sentence as one note on the board, a photo with its
 * line as one parcel. Only where every word, link and photo finds a place, uncut.
 */
function asEntries(
  page: Page,
  old: ElementRecord,
  record: ElementRecord,
  fill: Json,
): WayIn | undefined {
  const bits = holds(page, old, fill);
  const fromLinks = (bit: Bit) => isFrom(bit.from) && bit.from.$from === 'facts/links';
  if (bits.length && bits.every(fromLinks)) return linksInto(record, page.facts.links);
  const of = (sort: Sort) =>
    bits.filter((bit) => bit.sort === sort && !isAlt(bit)).map((bit) => bit.value);
  if (['list', 'drawing', 'sound', 'day'].some((sort) => of(sort as Sort).length)) return undefined;
  const [words, links, pictures] = [of('words'), of('link'), of('picture')];
  const with_ = {
    ...(links[0] ? { link: links[0] } : {}),
    ...(pictures[0] ? { picture: pictures[0] } : {}),
  };
  // our own list says of each entry what the lists of a page say: it goes along as it is
  const items = isOwn(old, 'list') ? (fill as { items?: Json } | null)?.items : undefined;
  const several = Array.isArray(items)
    ? [items as unknown as PourItem[]]
    : links.length > 1 || pictures.length > 1
      ? [oneByOne(old, bits)]
      : (words.length ? inPieces(words) : []).flatMap((items) =>
          Object.keys(with_).length && items.length > 1
            ? []
            : [items.map((one, n) => (n ? one : { ...one, ...with_ }))],
        );
  const seen = bits.filter((bit) => !isAlt(bit));
  // numbers and what they said yes to come along where they can; words, links and photos have to
  for (const must of [seen, seen.filter(({ sort }) => sort !== 'number' && sort !== 'yes')])
    for (const full of several) {
      if (!full.length) continue;
      for (const recipe of record.recipes ?? []) {
        const able =
          recipe.takes === 'list' ||
          (recipe.takes === 'pictures' && pictures.length > 0) ||
          (recipe.takes === 'links' && links.length > 0);
        if (!able) continue;
        const field = fieldAt(record.fill, recipe.to);
        if (field?.kind !== 'list' || full.length > field.max) continue;
        if (full.length > (recipe.most ?? 60) || !canTake(full, recipe)) continue;
        const value = entries(field.of, full, recipe);
        const whole: Record<string, Json> = {};
        place(whole, recipe.to, value);
        const kept = unkept(must, holds(page, record, whole)).length === 0;
        if (kept) return { path: recipe.to, value };
      }
    }
  return undefined;
}

/**
 * Fills something new with everything the old one held. Whatever finds no place is told, so nobody loses words without
 * noticing.
 */
export function carry(
  page: Page,
  old: ElementRecord,
  fill: Json,
  next: ElementRecord,
): { fill: Record<string, Json>; lost: string[]; unread?: true } {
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
    const [to] = list ? listWays(next, list) : [];
    if (to && !filled(into, to.path)) take(bit, to.path, to.value);
    else if (list) homeless.push(list);
  }
  // our own facts and people come with the page, whatever stood there before
  const holdsNothing = isOwn(next, 'facts') || isOwn(next, 'met');
  if (!holdsNothing) {
    for (const bit of of('picture')) {
      const [to] = fileWays(next, bit.value, into);
      if (to && (Array.isArray(to.value) || !filled(into, to.path))) take(bit, to.path, to.value);
    }
    // a list that goes nowhere still has its photos
    if (!Object.keys(into).length) {
      const photo = homeless.flatMap((list) => list.items.flatMap((one) => one.picture ?? []))[0];
      const [to] = photo ? fileWays(next, photo, into) : [];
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
  const hangs =
    holds(page, old, fill).some((bit) => bit.sort === 'picture') && !of('picture').length;
  for (const bit of of('words')) {
    // what a photo shows is read out, never written over it; where the photo itself found no place, it speaks for it
    if (isAlt(bit) && hangs) continue;
    for (const path of places) {
      if (filled(into, path)) continue;
      const got = settle(fieldAt(next.fill, path) as Field, bit.from ?? bit.value, path, sources);
      if (!('ok' in got)) continue;
      take(bit, path, got.ok);
      break;
    }
  }
  const had = shows(page, old, fill);
  const told = (now: Record<string, Json>) => {
    const lost = unkept(had, shows(page, next, now));
    return {
      fill: now,
      lost: sayAll(page, had, lost),
      ...(lost.some(isAlt) ? { unread: true as const } : {}),
    };
  };
  // a few words, or a photo with its line, can be one entry of a list the element would otherwise stand empty for
  if (left.size || missing(next, into).length) {
    const way = asEntries(page, old, next, fill);
    if (way) {
      const whole: Record<string, Json> = {};
      place(whole, way.path, way.value);
      if (missing(next, whole).length <= missing(next, into).length) return told(whole);
    }
  }
  return told(into);
}

/** What still has to be filled before a visitor sees it, as its own questions. */
export function missing(record: ElementRecord, fill: Json): { path: string; ask: string }[] {
  return record.starts.flatMap((dotted) => {
    const path = dotted.replaceAll('.', '/');
    if (isFrom(fill)) return [];
    const value = at(fill, path);
    const field = fieldAt(record.fill, path);
    const empty =
      value === undefined || value === '' || (Array.isArray(value) && value.length === 0);
    // a choice or a number has an answer of its own already
    if (!empty || !field || ('default' in field && field.default !== undefined)) return [];
    return [{ path, ask: field.ask ?? field.label ?? path }];
  });
}
