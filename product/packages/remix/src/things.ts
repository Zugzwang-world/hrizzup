import { at, isPlainObject } from './apply.ts';
import { carry, holds, sayLost } from './carry.ts';
import { type Desk, MOST, No } from './desk.ts';
import { pouredFrom, without, withValue } from './fill.ts';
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
import { fieldAt, firstWords, isFrom, settle, settleAll, sourcesOf } from './settle.ts';
import { isOwn, type Made } from './shelf.ts';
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
};

export function put(desk: Desk, one: Putting, as: MovesAs): Done {
  const record = recordFor(desk, one.is);
  if (one.from || one.text || (one.fill && Object.keys(one.fill).length)) mayRebuild(record, as);
  let fill = settledFill(desk, record, one.fill ?? {}, as);
  if (one.text) {
    const path = firstWords(record.fill, record.about);
    if (path)
      fill = withValue(
        record.fill,
        fill,
        path,
        orSay(settle(fieldAt(record.fill, path) as Made['fill'][string], one.text, path)),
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
    ...noted(stillEmpty(record, thing.fill)),
  };
}
export const noted = (...all: (string | undefined)[]) => {
  const note = all.filter(Boolean).join(' ');
  return note ? { note } : {};
};

function settledFill(desk: Desk, record: Made, fill: Record<string, unknown>, as: MovesAs): Json {
  if (isFrom(fill)) {
    if (fill.$from === 'facts/song' && isOwn(record, 'player') && desk.page.facts.song)
      return { $from: 'facts/song' };
    throw new No('shape', `“${record.name}” can’t be filled from that. Use "pour".`);
  }
  const settled = orSay(settleAll(record.fill, fill, '', sourcesOf(desk.page, record)));
  onlyTheirs(settled, as);
  for (const [name, value] of Object.entries(settled as Record<string, Json>))
    madeUp(record, name, value, as);
  return settled;
}

/**
 * What stands in a list of theirs isn't written into one thing by somebody else: it would be made up, and stand only there. One
 * entry that the person typed there may be put right with their own words for it.
 */
function madeUp(record: Made, path: string, value: Json, as: MovesAs, said?: string): void {
  if (!isAi(as) || isFrom(value)) return;
  const lists = [
    ...(isOwn(record, 'list') ? ['items'] : []),
    ...(isOwn(record, 'links') ? ['links'] : []),
    ...(record.recipes ?? []).filter((one) => one.takes === 'list').map((one) => one.to),
  ];
  if (lists.some((to) => path.startsWith(`${to}/`)) && !isPlainObject(value)) {
    if (told(said, as)) return;
    throw new No(
      'shape',
      'What stands in an entry is theirs. Add "said" with the words they told you.',
    );
  }
  const listed = lists.some((to) => `${path}/`.startsWith(`${to}/`) || to.startsWith(`${path}/`));
  // a group beside the list may be written, as long as no entries come with it
  if (
    listed &&
    !(
      isPlainObject(value) &&
      !/\[/.test(JSON.stringify(value)) &&
      !lists.some((to) => path.startsWith(`${to}/`))
    )
  ) {
    throw new No(
      'shape',
      'Entries come from a list of theirs. Make it with {"do":"list","name":…,"add":[…],"said":"their words"}, then pour it in with "from".',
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
  record: Made,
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
    };
  }
  const thing = thingOf(desk, one.on);
  const record = desk.record(thing);
  const called = nameOfThing(thing, desk.shelf);
  if (one.field === 'back' || one.field === 'back/words') {
    const text = orSay(settle({ kind: 'long_text', max: 600 }, one.to, 'back'));
    if (text === '') desk.cut(`things/${thing.id}/back`);
    else desk.set(`things/${thing.id}/back`, { ...thing.back, words: text });
    return { says: `Wrote something on the back of ${called}`, on: thing.id };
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
  madeUp(record, field, value, as, one.said);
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
    ...noted(stillEmpty(record, desk.thing(thing.id).fill)),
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
  const given = settledFill(desk, next, one.fill ?? {}, as) as Record<string, Json>;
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
      lost.length
        ? `This found no place in it: ${lost.slice(0, 5).join(', ')}${lost.length > 5 ? `, and ${lost.length - 5} more` : ''}.`
        : undefined,
      stillEmpty(next, fill),
    ),
  };
}
const merged = (a: Json | undefined, b: Json): Json =>
  isPlainObject(a) && isPlainObject(b) && !('$from' in a) && !('$from' in b) ? { ...a, ...b } : b;

export function pour(desk: Desk, one: MoveOf<'pour'>, as: MovesAs): Done {
  const thing = thingOf(desk, one.on);
  const record = desk.record(thing);
  mayRebuild(record, as);
  const source = sourceOf(desk, one.from, as);
  const whole = 'path' in source && source.path === 'facts/song';
  const base = isFrom(thing.fill) && !whole ? songApart(desk.page) : thing.fill;
  desk.set(`things/${thing.id}/fill`, pourInto(desk, record, base, source, one.as));
  const what =
    'list' in source
      ? `“${short(source.list.name)}”`
      : 'file' in source
        ? 'a photo'
        : `the ${source.path.split('/')[1] ?? source.path}`;
  return {
    says: `Poured ${what} into ${nameOfThing(thing, desk.shelf)}`,
    on: thing.id,
    ...noted(stillEmpty(record, desk.thing(thing.id).fill)),
  };
}
