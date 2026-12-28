import { contrast, type Hex } from '@hrizzup/core';
import { bytesOf, isObject, same } from './json.ts';
import { isCore, isOwn, LIMITS } from './limits.ts';
import { partsOf } from './path.ts';
import { underShare } from './place/boxes.ts';
import type { ElementRecord, Field, Fields, Records } from './record.ts';
import { fromsIn, isFrom, resolve } from './resolve.ts';
import { fileId, linkTo, pageSchema } from './schema.ts';
import { filesOf } from './shown.ts';
import type { By, Json, Page, Thing } from './types.ts';
import { every, nameOf, partsIn, recordOf } from './words.ts';

export type FitCode =
  | 'shape'
  | 'locked'
  | 'gone'
  | 'full'
  | 'covered'
  | 'faint'
  | 'small'
  | 'heavy'
  | 'empty';

/** One thing the check found: which thing, one plain line, and whether it stops the step (or, for `heavy`, Publish). */
export type Fit = { code: FitCode; id?: string; says: string; stop: boolean };

/** What the check can use beyond the page itself. Everything here is optional. */
export type Screen = {
  /** The page before the change, and whose change it is: `locked` compares the two. */
  was?: Page;
  by?: By;
  /** The files this page has. Left out, files aren't looked up. */
  files?: { has(id: string): boolean };
  /** How large our own words really stand, measured. */
  words?: { id: string; px: number; wide?: boolean }[];
};

const stops = (code: FitCode, says: string, id?: string): Fit => ({
  code,
  ...(id === undefined ? {} : { id }),
  says,
  stop: true,
});
const warns = (code: FitCode, says: string, id?: string): Fit => ({
  ...stops(code, says, id),
  stop: false,
});

/**
 * The check on every page. What stops is refused by the server; the rest is offered with a way to mend it. It reads the page alone:
 * for `faint` and `heavy`, which need a picture or a scale, call the functions of the same name with what was measured.
 */
function check(page: unknown, shelf: Records, screen: Screen = {}): Fit[] {
  const found = faults(page, shelf, screen);
  if (!pageSchema.safeParse(page).success) return found;
  const good = page as Page;
  return [
    ...found,
    ...good.things
      .filter((thing) => isEmpty(good, thing, shelf))
      .map((thing) => emptyFit(thing, shelf)),
    ...covered(good, shelf),
    ...small(screen.words),
  ];
}

/** The part of the check where something can stop a step. It runs with every step, so nothing slow belongs here. */
function faults(page: unknown, shelf: Records, screen: Screen): Fit[] {
  const read = pageSchema.safeParse(page);
  if (!read.success) return shapeOf(page, read.error.issues);
  const good = page as Page;
  return [
    ...full(good),
    ...twice(good),
    ...gone(good, shelf, screen),
    ...good.things.flatMap((thing) => fields(thing, shelf)),
    ...(screen.was ? locked(screen.was, good, screen.by) : []),
  ];
}

/** Only what stops, and only what the change brought: a page that already had a fault can still be worked on. */
export function newStops(was: Page, now: unknown, shelf: Records, screen: Screen = {}): Fit[] {
  const found = faults(now, shelf, { ...screen, was }).filter((one) => one.stop);
  if (found.length === 0) return [];
  const had = faults(was, shelf, { files: screen.files }).filter((one) => one.stop);
  return found.filter((one) => !had.some((old) => old.code === one.code && old.says === one.says));
}

// Written as `check` here: the linter takes a call of `fit(` for a focused test.
export { check as fit };

type Issue = {
  code: string;
  path: PropertyKey[];
  origin?: unknown;
  maximum?: unknown;
  message: string;
};

const COUNTED: { [list: string]: string } = {
  things: 'things',
  bands: 'parts',
  rooms: 'further pages',
  lists: 'lists',
  items: 'lines in a list',
  links: 'links',
  loves: 'things you love',
  for: 'reasons to come',
};

function shapeOf(page: unknown, issues: readonly Issue[]): Fit[] {
  return issues.slice(0, 5).map((issue) => {
    const [root, place] = issue.path;
    const id =
      isObject(page) && root === 'things' && Array.isArray(page.things) && typeof place === 'number'
        ? (page.things[place] as { id?: unknown } | undefined)?.id
        : undefined;
    const thing = typeof id === 'string' ? id : undefined;
    const field = String(issue.path.filter((part) => typeof part === 'string').at(-1) ?? 'page');
    if (issue.code === 'too_big' && issue.origin === 'array') {
      return stops('full', `A page can have ${issue.maximum} ${COUNTED[field] ?? field}.`, thing);
    }
    if (issue.code === 'too_big' && issue.origin === 'string') {
      return stops('full', `That is too long. It can have ${issue.maximum} letters.`, thing);
    }
    return stops(
      'shape',
      `This doesn't fit on a page: ${issue.path.map(String).join('/') || 'page'}.`,
      thing,
    );
  });
}

function full(page: Page): Fit[] {
  return bytesOf(page) > LIMITS.pageBytes
    ? [
        stops(
          'full',
          'This page holds as much as a page can. Take something off, or use a further page.',
        ),
      ]
    : [];
}

function twice(page: Page): Fit[] {
  const out: Fit[] = [];
  const once = (ids: string[], thing?: string) => {
    if (new Set(ids).size !== ids.length) {
      out.push(stops('shape', 'Two things on this page have the same id.', thing));
    }
  };
  for (const list of [page.rooms, page.bands, page.things, page.lists])
    once(list.map((one) => one.id));
  for (const list of page.lists) once(list.items.map((one) => one.id));
  once((page.facts.links ?? []).map((one) => one.id));
  once(page.rooms.map((one) => one.word));
  return out;
}

function gone(page: Page, shelf: Records, screen: Screen): Fit[] {
  const out: Fit[] = [];
  for (const band of page.bands) {
    if (band.room !== '' && !page.rooms.some((room) => room.id === band.room)) {
      out.push(stops('gone', 'The page this part belongs to is gone.', band.id));
    }
  }
  for (const thing of page.things) {
    if (!page.bands.some((band) => band.id === thing.band)) {
      out.push(stops('gone', 'The part of the page this belongs to is gone.', thing.id));
    }
    if (!recordOf(thing, shelf)) {
      out.push(stops('gone', "We don't have this thing any more.", thing.id));
    }
    for (const from of fromsIn(thing.fill)) {
      const [root, id] = partsOf(from.$from);
      if (root === 'lists' && !page.lists.some((list) => list.id === id)) {
        out.push(
          stops('gone', `${nameOf(thing, shelf)} is filled from a list that is gone.`, thing.id),
        );
      }
    }
  }
  const { files } = screen;
  if (files && filesOf(page).some((file) => !files.has(file))) {
    const thing = page.things.find((one) =>
      filesOf({ things: [one] } as unknown as Page).some((file) => !files.has(file)),
    );
    out.push(stops('gone', 'A picture or sound on this page is gone.', thing?.id));
  }
  return out;
}

/** What a thing holds against its record: every field known, each of its kind. */
function fields(thing: Thing, shelf: Records): Fit[] {
  const record = recordOf(thing, shelf);
  if (!record) return [];
  const own = isOwn(thing.is);
  const out: Fit[] = [];
  for (const [part, value] of [
    ['fill', thing.fill],
    ['look', thing.look],
  ] as const) {
    if (!isObject(value)) {
      out.push(stops('shape', `${record.name} can't be read.`, thing.id));
      continue;
    }
    for (const [name, one] of Object.entries(value)) {
      const field = Object.hasOwn(record[part], name) ? record[part][name] : undefined;
      if (!field) {
        if (own) continue;
        out.push(
          isCore(thing.is)
            ? stops('locked', `Only the words and the look of ${record.name} can change.`, thing.id)
            : stops('shape', `${record.name} has no place for "${name}".`, thing.id),
        );
        continue;
      }
      const problem = wrong(field, one, part === 'fill' ? broughtTo(record, name) : NOTHING, name);
      if (problem) {
        const asked = field.ask ?? field.label ?? name;
        out.push(stops(problem.code, `${record.name}, "${asked}": ${problem.says}`, thing.id));
      }
    }
  }
  return out;
}

type Wrong = { code: 'shape' | 'full'; says: string } | null;
const not = (says: string): Wrong => ({ code: 'shape', says });

/** What an element's own recipes write into the entries of a list besides what is the person's: where it lies ("in the list/name"). */
type Brought = ReadonlySet<string>;
const NOTHING: Brought = new Set();
const mark = (at: string, name: string, value: unknown) => `${at}/${name} ${JSON.stringify(value)}`;
function broughtTo({ recipes = [] }: ElementRecord, first: string): Brought {
  return new Set(
    recipes
      .filter(({ to }) => partsOf(to)[0] === first)
      .flatMap(({ to, set = {}, vary = {} }) => [
        ...Object.entries(set).map(([name, value]) => mark(to, name, value)),
        ...Object.entries(vary).flatMap(([name, some]) =>
          some.map((value) => mark(to, name, value)),
        ),
      ]),
  );
}

function wrong(field: Field, value: Json, brought: Brought, at: string): Wrong {
  if (value === null || isFrom(value)) return null;
  switch (field.kind) {
    case 'text':
    case 'long_text':
      if (typeof value !== 'string') return not('this needs words.');
      return field.max !== undefined && value.length > field.max
        ? { code: 'full', says: `that is too long. It can have ${field.max} letters.` }
        : null;
    case 'number': {
      if (typeof value !== 'number') return not('this needs a number.');
      const { min = Number.NEGATIVE_INFINITY, max = Number.POSITIVE_INFINITY } = field;
      return value < min || value > max ? not(`this goes from ${min} to ${max}.`) : null;
    }
    case 'boolean':
      return typeof value === 'boolean' ? null : not('this is on or off.');
    case 'choice':
      return field.options.some((one) => one.name === value) ? null : not("that isn't a choice.");
    case 'date':
      return typeof value === 'string' && (value === '' || !Number.isNaN(Date.parse(value)))
        ? null
        : not('this needs a day.');
    case 'link':
      return value === '' || linkTo.safeParse(value).success
        ? null
        : not('this needs an address that begins with https.');
    case 'colour':
      return typeof value === 'string' && /^(?:#[0-9a-fA-F]{6}|[a-z][a-z0-9]{0,20})$/.test(value)
        ? null
        : not('this needs a colour.');
    case 'file':
      return value === '' || fileId.safeParse(value).success ? null : not('this needs a file.');
    case 'doc':
      return typeof value === 'string' && /^(?:d_[A-Za-z0-9]{16})?$/.test(value)
        ? null
        : not('this needs a document.');
    case 'list':
      if (!Array.isArray(value)) return not('this needs a list.');
      if (field.max !== undefined && value.length > field.max) {
        return { code: 'full', says: `it can have ${field.max} lines.` };
      }
      return value.map((one) => wrong(field.of, one, brought, at)).find(Boolean) ?? null;
    case 'group':
      return isObject(value)
        ? wrongIn(field.fields, value, brought, at)
        : not('this is not whole.');
    default:
      return null;
  }
}

function wrongIn(of: Fields, value: { [key: string]: Json }, brought: Brought, at: string): Wrong {
  for (const [name, one] of Object.entries(value)) {
    if (name === 'id' && typeof one === 'string') continue;
    if (brought.has(mark(at, name, one))) continue;
    const field = Object.hasOwn(of, name) ? of[name] : undefined;
    const problem = field
      ? wrong(field, one, brought, `${at}/${name}`)
      : not(`there is no place for "${name}".`);
    if (problem) return problem;
  }
  return null;
}

/** What nobody may change: where a thing came from, and, for an AI, a core element's fill, remixing, and a gift. */
function locked(was: Page, now: Page, by?: By): Fit[] {
  const out: Fit[] = [];
  const before = new Map(was.things.map((thing) => [thing.id, thing]));
  for (const thing of now.things) {
    const old = before.get(thing.id);
    if (!old) continue;
    if (old.from && !same(old.from, thing.from)) {
      out.push(stops('locked', 'Where a thing came from always stays with it.', thing.id));
    }
    if (by?.who === 'ai' && isCore(thing.is) && !same(old.fill, thing.fill)) {
      out.push(stops('locked', 'Only the look of this thing can be changed by an AI.', thing.id));
    }
  }
  if (by?.who === 'ai' && was.open !== now.open) {
    out.push(stops('locked', 'Only you can say whether others may remix your page.'));
  }
  if (by?.who === 'ai' && !same(was.gift ?? null, now.gift ?? null)) {
    out.push(stops('locked', 'Only you can change what a gift says.'));
  }
  return out;
}

const holdsNothing = (value: Json | undefined): boolean =>
  value === undefined ||
  value === null ||
  (typeof value === 'string' && value.trim() === '') ||
  (Array.isArray(value) && value.length === 0);

/** Whether a thing is still without what it needs to look finished. */
export function isEmpty(page: Page, thing: Thing, shelf: Records): boolean {
  const record = recordOf(thing, shelf);
  if (!record?.starts?.length) return false;
  const fill = resolve(page, thing, record);
  return record.starts.some((path) => every(fill, partsIn(path)).every(holdsNothing));
}

const emptyFit = (thing: Thing, shelf: Records): Fit =>
  warns('empty', `${nameOf(thing, shelf)} is still empty, so visitors don't see it yet.`, thing.id);

/** The page as it can be published: without the things that are still empty. */
export function withoutEmpty(page: Page, shelf: Records): Page {
  return { ...page, things: page.things.filter((thing) => !isEmpty(page, thing, shelf)) };
}

/** Our own words, facts and links: what must never lie hidden under something. */
const READ = new Set(['own/title', 'own/words', 'own/link', 'own/links', 'own/facts', 'own/day']);

function covered(page: Page, shelf: Records): Fit[] {
  const out: Fit[] = [];
  for (const band of page.bands) {
    if (band.way !== 'free') continue;
    // The last in the list lies on top. A drawing is lines, so what is under it can still be read.
    const things = page.things.filter(
      (thing) => thing.band === band.id && !thing.hidden && thing.at,
    );
    for (const [i, thing] of things.entries()) {
      if (!READ.has(thing.is)) continue;
      const over = things.slice(i + 1).filter((one) => one.is !== 'own/ink');
      const isUnder = (['phone', 'wide'] as const).some((screen) => {
        const box = thing.at?.[screen];
        if (!box) return false;
        const boxes = over.map((one) => one.at?.[screen] ?? one.at?.phone).filter((one) => !!one);
        return underShare(box, boxes) > LIMITS.covered;
      });
      if (isUnder) {
        out.push(
          warns(
            'covered',
            `${nameOf(thing, shelf)} can't be read: something lies over it.`,
            thing.id,
          ),
        );
      }
    }
  }
  return out;
}

function small(measured: Screen['words'] = []): Fit[] {
  const says = 'These words are too small to read on a phone.';
  const out = new Map<string, Fit>();
  for (const { id, px, wide } of measured) {
    if (px < (wide ? LIMITS.wordsLaptop : LIMITS.wordsPhone)) out.set(id, warns('small', says, id));
  }
  return [...out.values()];
}

/** Words against what is really behind them. Give the colour nearest to unreadable that lies behind the words. */
export function faint(seen: { id?: string; ink: string; behind: string }): Fit | null {
  return contrast(seen.ink as Hex, seen.behind as Hex) < LIMITS.contrast
    ? warns('faint', 'These words are hard to read on what is behind them.', seen.id)
    : null;
}

/** The first screen's weight, thing by thing, in bytes. It names the heaviest. */
export function heavy(
  parts: readonly { id?: string; name?: string; bytes: number }[],
  most: number = LIMITS.firstScreenBytes,
): Fit | null {
  const all = parts.reduce((sum, one) => sum + one.bytes, 0);
  const first = parts.reduce<(typeof parts)[number] | undefined>(
    (top, one) => (top && top.bytes >= one.bytes ? top : one),
    undefined,
  );
  if (all <= most || !first) return null;
  const name = first.name ?? 'One thing';
  return stops(
    'heavy',
    `${name} makes the first screen too slow to open. Move it further down.`,
    first.id,
  );
}
