import type { ElementRecord, Field } from '@hrizzup/page';
import { at, isPlainObject } from './apply.ts';
import { carry } from './carry.ts';
import { type Desk, MOST, No } from './desk.ts';
import { pouredFrom, without, withValue } from './fill.ts';
import { holds, leftOut, sayLost, standsIn } from './holds.ts';
import { settings } from './laying.ts';
import {
  type Done,
  isAi,
  type MovesAs,
  mayRebuild,
  onlyTheirs,
  orSay,
  pourInto,
  recordFor,
  short,
  sourceOf,
  stillEmpty,
  takesWhat,
  thingOf,
  told,
} from './means.ts';
import { nameOfThing, whatIs } from './names.ts';
import type { Json, Page, Thing } from './page.ts';
import { isOwn } from './record.ts';
import { fieldAt, firstWords, isFrom, settle, settleAll, sourcesOf } from './settle.ts';
import type { MoveOf } from './vocabulary.ts';
import { KNOWN_PLACES, toPlace, whereIn } from './where.ts';

// the moves

type Putting = {
  is: string;
  where?: string | undefined;
  text?: string | undefined;
  fill?: Record<string, unknown> | undefined;
  look?: Record<string, unknown> | undefined;
  from?: string | undefined;
  said?: string | undefined;
};

export function put(desk: Desk, one: Putting, as: MovesAs): Done {
  const record = recordFor(desk, one.is);
  if (one.from || one.text || (one.fill && Object.keys(one.fill).length)) mayRebuild(record, as);
  let fill = settledFill(desk, record, one.fill ?? {}, as, one.said);
  if (one.text) {
    const path = firstWords(record.fill, record.about);
    if (path) madeUp(desk.page, record, path, one.text, as, one.said);
    if (path)
      fill = withValue(
        record.fill,
        fill,
        path,
        orSay(settle(fieldAt(record.fill, path) as ElementRecord['fill'][string], one.text, path)),
      );
  }
  if (one.from) fill = pourInto(desk, record, fill, sourceOf(desk, one.from, as));
  const settings = orSay(settleAll(record.look, one.look ?? {}));
  const where = whereOf(one.where);
  const id = newThing(desk, record, fill, settings);
  // things are moved "to the top", and put "at the top"
  const says = where
    ? toPlace(desk, id, where)
        .replace(/^to the /, 'at the ')
        .replace(/^to another/, 'in another')
    : '';
  const placed = says && (where?.by || where?.side) ? says : `on the page${says && `, ${says}`}`;
  const thing = desk.thing(id);
  return {
    says: `Put ${nameOfThing(thing, desk.shelf, true)} ${placed}`,
    made: [id],
    on: id,
    ...noted(
      claimed(desk, [one.text ?? '', one.fill ?? {}] as Json, as, one.said),
      leaves(desk, record, thing.fill),
      stillEmpty(record, thing.fill),
    ),
  };
}
/** An element shows so many entries, and of each what it has a place for. */
const leaves = (desk: Desk, record: ElementRecord, fill: Json): string | undefined => {
  const all = leftOut(desk.page, record, fill);
  return all.length ? `It leaves out: ${all.join(', ')}.` : undefined;
};
export const noted = (...all: (string | undefined)[]) => {
  const note = all.filter(Boolean).join(' ');
  return note ? { note } : {};
};

function settledFill(
  desk: Desk,
  record: ElementRecord,
  fill: Record<string, unknown>,
  as: MovesAs,
  said?: string,
): Json {
  if (isFrom(fill)) {
    if (fill.$from === 'facts/song' && isOwn(record, 'player') && desk.page.facts.song)
      return { $from: 'facts/song' };
    throw new No('shape', `“${record.name}” can’t be filled from that. Use "pour".`);
  }
  const settled = orSay(settleAll(record.fill, fill, '', sourcesOf(desk.page, record)));
  onlyTheirs(settled, as);
  for (const [name, value] of Object.entries(settled as Record<string, Json>))
    madeUp(desk.page, record, name, value, as, said);
  return settled;
}

/** Our own things in which an AI may write: a line under a photo, a drawing. The rest of what they hold is known here. */
const FREE = new Set(['own/pictures', 'own/ink', 'own/sound']);
const KNOWN: Readonly<Record<string, readonly string[]>> = { 'own/day': ['place', 'people'] };
/** Fields whose words are facts by themselves: where, when, how to reach somebody, what they are called. */
const TRUE =
  /^(place|town|city|address|phone|bookings|flight|hours|when|since|until|valid|names?|mon|tue|wed|thu|fri|sat|sun)$/;
/** What stands in words and can only be known by somebody who was told: a number, a price, an hour, a day, a mail address. */
const TELLS =
  /\d+(?:[.,:]\d+)*|\S+@\S+|\b(?:mon|tues|wednes|thurs|fri|satur|sun)days?\b|\b(?:january|february|april|june|july|august|september|october|november|december)\b/gi;

const onPage = (page: Page): string =>
  JSON.stringify([
    ...[page.name, page.line, page.facts, page.lists],
    ...[page.rooms, page.bands, page.things],
  ]).toLowerCase();

/**
 * What an AI's own words claim that wasn't on the page: "since 1962", "on Saturday". They may be written, since the person reads them
 * first, but they are asked whether it is right.
 */
function claimed(desk: Desk, value: Json, as: MovesAs, said?: string): string | undefined {
  if (!isAi(as) || told(said, as)) return undefined;
  const there = onPage(desk.was);
  const texts = (one: Json): string[] =>
    typeof one === 'string'
      ? /^(f_|https?:|mailto:|tel:)/.test(one)
        ? []
        : [one]
      : one && typeof one === 'object' && !isFrom(one)
        ? Object.entries(one).flatMap(([name, it]) => (name === 'id' ? [] : texts(it as Json)))
        : [];
  const all = texts(value).flatMap((text) => text.match(TELLS) ?? []);
  const fresh = [...new Set(all)].filter((one) => !standsIn(there, one.toLowerCase(), 1));
  return fresh.length
    ? `Is ${fresh
        .slice(0, 3)
        .map((one) => `“${short(one, 30)}”`)
        .join(', ')} right? It wasn’t on the page before.`
    : undefined;
}

const onlyFiles = (of: Field): boolean =>
  of.kind === 'file' ||
  (of.kind === 'group' && Object.values(of.fields).every((one) => one.kind === 'file'));

/** Where in this only they can know what is true: a day, a number, what stands in a list, who was there. */
function factIn(
  page: Page,
  record: ElementRecord,
  field: Field,
  value: Json,
  path: string,
): string | undefined {
  if (value === '' || isFrom(value) || field.kind === 'file' || record.key === 'own/ink')
    return undefined;
  if (typeof value === 'string' && (field.kind === 'text' || field.kind === 'long_text')) {
    const name = path.slice(path.lastIndexOf('/') + 1);
    const says = value.trim().toLowerCase();
    if (TRUE.test(name) && says && !standsIn(onPage(page), says, 1)) return path;
  }
  if (FREE.has(record.key)) return undefined;
  if (field.kind === 'date' || field.kind === 'number') return path;
  if (field.kind === 'list') return onlyFiles(field.of) ? undefined : path;
  if (field.kind === 'group' && isPlainObject(value)) {
    for (const [name, one] of Object.entries(value)) {
      const of = Object.hasOwn(field.fields, name) ? field.fields[name] : undefined;
      const found = of && factIn(page, record, of, one, `${path}/${name}`);
      if (found) return found;
    }
  }
  return KNOWN[record.key]?.includes(path) ? path : undefined;
}

/**
 * What only the person can know isn't written by somebody else without the words they said it in. And whole entries belong in a list
 * of theirs, where the thing takes one: written into it they would stand only there.
 */
function madeUp(
  page: Page,
  record: ElementRecord,
  path: string,
  value: Json,
  as: MovesAs,
  said?: string,
): void {
  if (!isAi(as)) return;
  const names = path.split('/');
  const above = names
    .map((_, n) => names.slice(0, n + 1).join('/'))
    .find((one) => fieldAt(record.fill, one)?.kind === 'list');
  const field = fieldAt(record.fill, path);
  const within = above !== undefined && above !== path && field?.kind !== 'file';
  const fact =
    within && !FREE.has(record.key)
      ? isPlainObject(value)
        ? above
        : path
      : field && factIn(page, record, field, value, path);
  if (!fact) return;
  const joins =
    (isOwn(record, 'list') && fact === 'items') ||
    (isOwn(record, 'links') && fact === 'links') ||
    record.recipes?.some((one) => one.takes === 'list' && one.to === fact);
  if (joins) {
    throw new No(
      'shape',
      'Entries come from a list of theirs. Make it with {"do":"list","name":…,"add":[…],"said":"their words"}, then pour it in with "from".',
    );
  }
  if (!told(said, as)) {
    throw new No(
      'shape',
      `“${short(fact)}” says something only they know. Add "said" with the words they told you, or leave it out.`,
    );
  }
}

export function whereOf(said: string | undefined) {
  if (!said) return undefined;
  const where = whereIn(said);
  if (!where)
    throw new No(
      'shape',
      `I don’t know the place “${short(said, 60)}”. Say it like: ${KNOWN_PLACES}.`,
    );
  return where;
}

/** Something new stands at the end of the front page, in a band of its own, until it is placed. */
export function newThing(
  desk: Desk,
  record: ElementRecord,
  fill: Json,
  settings: Json,
  more: Partial<Thing> = {},
): string {
  if (desk.page.things.length >= MOST.things) {
    throw new No(
      'full',
      `A page holds ${MOST.things} things, and this one is full. Take something away first.`,
    );
  }
  const last = desk.bandsOf('').findLast((one) => !one.hidden);
  const own = record.key.startsWith('own/');
  // our own words and pictures may follow each other; an element gets room around it
  const along =
    last &&
    own &&
    last.way === 'one' &&
    desk.within(last.id).every((one) => one.is.startsWith('own/')) &&
    !last.title;
  const band = along
    ? last.id
    : desk.addBand(
        record.size?.page ? { edge: 'window' } : {},
        last?.id ?? (desk.page.bands.length ? null : undefined),
      );
  const id = desk.name('t');
  const one: Thing = {
    id,
    band,
    is: record.key,
    ver: record.version,
    fill,
    look: settings,
    ...more,
  };
  desk.do({ do: 'add', in: 'things', one });
  return id;
}

export function words(desk: Desk, one: MoveOf<'words'>, as: MovesAs): Done {
  if (/^(the )?(page|site|website)$/i.test(one.on.trim())) {
    const field = one.field === 'line' ? 'line' : 'name';
    if (field === 'name') theirName(as);
    else theirLine(one.said, as);
    return pageWords(desk, field, one.to);
  }
  const found = whatIs(desk.page, desk.shelf, one.on, ['thing', 'band', 'list']);
  if (found && 'band' in found) {
    const title = orSay(settle({ kind: 'text', max: 120 }, one.to, 'title'));
    if (title === '') desk.cut(`bands/${found.band.id}/title`);
    else desk.set(`bands/${found.band.id}/title`, title);
    return {
      says: title
        ? `Wrote “${short(String(title))}” above that part`
        : 'Took the words above it away',
      on: found.band.id,
      ...noted(claimed(desk, title, as, one.said)),
    };
  }
  const thing = thingOf(desk, one.on);
  const record = desk.record(thing);
  const called = nameOfThing(thing, desk.shelf);
  if (one.field === 'back' || one.field === 'back/words') {
    const text = orSay(settle({ kind: 'long_text', max: 600 }, one.to, 'back'));
    if (text === '') desk.cut(`things/${thing.id}/back`);
    else desk.set(`things/${thing.id}/back`, { ...thing.back, words: text });
    return {
      says: `Wrote something on the back of ${called}`,
      on: thing.id,
      ...noted(claimed(desk, text, as, one.said)),
    };
  }
  const field =
    one.field?.replace(/^fill[/.]/, '').replaceAll('.', '/') ??
    firstWords(record.fill, record.about);
  if (field && /^look[/.]/.test(field)) return settings(desk, thing, { [field.slice(5)]: one.to });
  const kind = field ? fieldAt(record.fill, field) : undefined;
  // a setting under its plain name is what they mean
  if (field && !kind && Object.hasOwn(record.look, field))
    return settings(desk, thing, { [field]: one.to });
  mayRebuild(record, as);
  if (!field) throw new No('shape', `“${record.name}” has no words. ${takesWhat(record)}`);
  if (!kind)
    throw new No('shape', `“${record.name}” has no “${short(field)}”. ${takesWhat(record)}`);
  const value = orSay(settle(kind, one.to, field, sourcesOf(desk.page, record)));
  onlyTheirs(value, as);
  const above = pouredFrom(thing.fill, field);
  if (above && !(isFrom(value) && !above.below)) {
    const { from, below } = above;
    if (from === 'name' || from === 'line') {
      if (from === 'name') theirName(as);
      else theirLine(one.said, as);
      return {
        ...pageWords(desk, from, one.to),
        on: thing.id,
        note: `It shows the page’s ${from}, so that changed everywhere.`,
      };
    }
    if (from.startsWith('lists/')) {
      const [, id, , entry] = `${from}/${below ? `items/${below}` : ''}`.split('/');
      throw new No(
        'shape',
        `It shows the list ${id}. Change it there and it changes here too: {"do":"list","on":"${id}","change":[{"on":"${entry || '…'}",…}],"said":"their words"}.`,
      );
    }
    // one fact as a whole comes apart, so that a word beside it can be changed
    const apart = from === 'facts/song' && !desk.page.facts.song?.[below as 'title'];
    if (!apart) {
      throw new No(
        'shape',
        `It shows ${from}. Change that with {"do":"fact","fact":"${from.split('/')[1]?.replace(/s$/, '')}",…} and their own words for it.`,
      );
    }
    desk.set(`things/${thing.id}/fill`, songApart(desk.page));
  }
  madeUp(desk.page, record, field, value, as, one.said);
  const base = desk.thing(thing.id).fill;
  desk.set(
    `things/${thing.id}/fill`,
    value === '' ? without(base, field) : withValue(record.fill, base, field, value),
  );
  return {
    says:
      value === ''
        ? `Took words away from ${called}`
        : typeof value === 'string' && kind.kind !== 'file'
          ? `Wrote “${short(value)}”`
          : kind.kind === 'file'
            ? `Gave ${called} another ${kind.of === 'sound' ? 'recording' : 'photo'}`
            : `Changed ${called}`,
    on: thing.id,
    ...noted(claimed(desk, value, as, one.said), stillEmpty(record, desk.thing(thing.id).fill)),
  };
}

/** What the page is called is a fact about somebody. */
function theirName(as: MovesAs): void {
  if (!isAi(as)) return;
  throw new No(
    'shape',
    'The name is theirs: {"do":"fact","fact":"name","to":…,"said":"their words"}.',
  );
}

/** The line under the name says who they are. */
function theirLine(said: string | undefined, as: MovesAs): void {
  if (told(said, as)) return;
  throw new No(
    'shape',
    'The line under the name says who they are. Add "said" with the words they told you.',
  );
}

/** The song from the facts, each part joined by itself, so that something can be written beside it. */
function songApart(page: Page): Json {
  return Object.fromEntries(
    (['link', 'title', 'by', 'cover'] as const)
      .filter((name) => page.facts.song?.[name])
      .map((name) => [name, { $from: `facts/song/${name}` }]),
  );
}

export function pageWords(desk: Desk, field: 'name' | 'line', to: unknown): Done {
  const text = orSay(settle({ kind: 'text', max: field === 'name' ? 80 : 200 }, to, field));
  if (field === 'name' && text === '')
    throw new No('shape', 'A page has a name. Ask them what it should be.');
  desk.set(field, text);
  return {
    says:
      field === 'name'
        ? `Called it “${short(String(text))}”`
        : text
          ? `Wrote “${short(String(text))}” under the name`
          : 'Took the line under the name away',
  };
}

export function swap(desk: Desk, one: MoveOf<'swap'>, as: MovesAs): Done {
  const thing = thingOf(desk, one.on);
  const old = desk.record(thing);
  const next = recordFor(desk, one.what);
  mayRebuild(old, as);
  mayRebuild(next, as);
  const was = nameOfThing(thing, desk.shelf);
  // the song they told us stays theirs: only what stands beside it is written here
  const song = isFrom(thing.fill) && old.key === next.key;
  if (song && isAi(as) && ['link', 'title', 'by', 'cover'].some((name) => one.fill?.[name])) {
    throw new No('shape', 'It shows facts/song. Change that with {"do":"fact","fact":"song",…}.');
  }
  const carried = carry(desk.page, old, song ? songApart(desk.page) : thing.fill, next);
  const lost = [...carried.lost];
  const given = settledFill(desk, next, one.fill ?? {}, as, one.said) as Record<string, Json>;
  let fill: Json = carried.fill;
  for (const [name, value] of Object.entries(given)) {
    const had = at(fill, name) as Json | undefined;
    const now = merged(had, value);
    if (had !== undefined && JSON.stringify(now) !== JSON.stringify(had)) {
      const left = JSON.stringify(now);
      lost.push(
        ...holds(desk.page, next, { [name]: had })
          .filter((bit) => !left.includes(JSON.stringify(bit.from ?? bit.value)))
          .map((bit) => sayLost(desk.page, bit)),
      );
    }
    fill = withValue(next.fill, fill, name, now);
  }
  const path = `things/${thing.id}`;
  desk.set(`${path}/is`, next.key);
  desk.set(`${path}/ver`, next.version);
  desk.set(`${path}/fill`, fill);
  desk.set(`${path}/look`, orSay(settleAll(next.look, one.look ?? {})));
  const now = nameOfThing(desk.thing(thing.id), desk.shelf, true);
  return {
    says: old.key === next.key ? `Made ${was} anew` : `Turned ${was} into ${now}`,
    on: thing.id,
    ...noted(
      claimed(desk, given, as, one.said),
      lost.length
        ? `This found no place in it: ${lost.slice(0, 5).join(', ')}${lost.length > 5 ? `, and ${lost.length - 5} more` : ''}.`
        : undefined,
      carried.unread
        ? 'What the photo shows, for people who can’t see it, isn’t read out there.'
        : undefined,
      stillEmpty(next, fill),
    ),
  };
}
const merged = (a: Json | undefined, b: Json): Json =>
  isPlainObject(a) && isPlainObject(b) && !('$from' in a) && !('$from' in b) ? { ...a, ...b } : b;

const HELD = {
  picture: 'a photo',
  cut: 'a cut-out',
  ink: 'a drawing',
  sound: 'a recording',
  model: 'a model',
} as const;

export function pour(desk: Desk, one: MoveOf<'pour'>, as: MovesAs): Done {
  const thing = thingOf(desk, one.on);
  const record = desk.record(thing);
  mayRebuild(record, as);
  const source = sourceOf(desk, one.from, as);
  const whole = 'path' in source && source.path === 'facts/song';
  const base = isFrom(thing.fill) && !whole ? songApart(desk.page) : thing.fill;
  desk.set(`things/${thing.id}/fill`, pourInto(desk, record, base, source, one.as));
  // a way out shows its picture only as a card
  const { as: is } = (thing.look ?? {}) as { as?: string };
  if (thing.is === 'own/link' && 'file' in source && is !== 'card')
    desk.set(`things/${thing.id}/look/as`, 'card');
  const what =
    'list' in source
      ? `“${short(source.list.name)}”`
      : 'file' in source
        ? HELD[source.sort ?? 'picture']
        : `the ${source.path.split('/')[1] ?? source.path}`;
  return {
    says: `Poured ${what} into ${nameOfThing(thing, desk.shelf)}`,
    on: thing.id,
    ...noted(stillEmpty(record, desk.thing(thing.id).fill)),
  };
}
