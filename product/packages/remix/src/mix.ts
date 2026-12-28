import type { ElementRecord, Files } from '@hrizzup/page';
import { at, isPlainObject } from './apply.ts';
import { carry, fieldsFor, fileWays, listWays, missing } from './carry.ts';
import { shapesOf } from './desk.ts';
import { emptied, holds, isSound, lostBetween, onlyUnread } from './holds.ts';
import type { MovesAs } from './means.ts';
import { several } from './moves.ts';
import type { Op, Page, Thing } from './page.ts';
import { PAINTS } from './paints.ts';
import { isOwn, recordAt, type Shelf, stays } from './record.ts';
import type { SaidMove } from './vocabulary.ts';

/**
 * What happens when one thing is laid on another. Anything may meet anything: a photo and a slate, a song and a photo, a list and a
 * shelf. The table below says what they could become, each written in the words everybody uses (`moves`). What can't be done
 * falls away by itself, so a new element needs no line here. Nothing that is left means they part again.
 *
 * `what` is something somebody holds: a photo, a cut-out, a drawing or a recording (`f_…`), a list (`l_…`), `name`, `line`,
 * `facts/song`, a ground (`ground/linen`), a set of colours (`paint/ferry`), a thing from the page (`t_…`), or an element.
 * `to` is a thing, a band, or `page`.
 */
export type MixWay = {
  /** Two to four words under its small picture: “As its picture”. */
  readonly label: string;
  readonly ops: readonly Op[];
  /** The line for the history. */
  readonly says: string;
  /** What it leaves on the page, to be chosen afterwards. */
  readonly on?: string;
  /** What a photo shows, for people who can't see it, isn't read out there any more. To be said beside it. */
  readonly unread?: true;
};
export type MixAs = Pick<MovesAs, 'by' | 'seed'> & { readonly files?: Files };

type Row = {
  readonly label: string;
  readonly moves: readonly SaidMove[];
  /** What it is called where something of theirs has to make room for it. Without it, such a way isn't offered. */
  readonly instead?: string;
};
const row = (label: string, ...moves: SaidMove[]): Row => ({ label, moves });
/** It goes in, and if something of theirs is there already, it takes its place and says so. */
const into = (label: string, move: SaidMove, instead = 'In its place'): Row => ({
  label,
  moves: [move],
  instead,
});

/** So many small pictures fit beside each other on a phone. */
const MOST = 4;

export function mix(
  page: Page,
  shelf: Shelf,
  what: string,
  to: string,
  as: MixAs = {},
): readonly MixWay[] {
  const there = to === 'page' || [...page.things, ...page.bands].some((one) => one.id === to);
  if (what === to || !there) return [];
  const seen = new Set<string>();
  const ways: MixWay[] = [];
  for (const { label, moves, instead } of rows(page, shelf, what, to, as)) {
    if (ways.length === MOST) break;
    const { done, page: after } = several(page, shelf, moves, movesAs(as));
    const ops = done.flatMap((one) => (one.ok ? one.ops : []));
    const last = done.at(-1);
    if (!last?.ok || done.some((one) => !one.ok) || ops.length === 0) continue;
    // what they said about themselves and their lists change only where they say so
    const lost = lostBetween(page, after, shelf);
    if (!lost || !(instead || onlyUnread(lost)) || !isSound(page, after, shelf)) continue;
    if (emptied(page, after, shelf)) continue;
    // named by chance, but otherwise the same
    const key = JSON.stringify(ops).replace(/"[tbi]_[a-z0-9]{8}"/g, '');
    if (seen.has(key)) continue;
    seen.add(key);
    const on = last.made.find((id) => id.startsWith('t_')) ?? last.on;
    ways.push({
      label: instead && !onlyUnread(lost) ? instead : label,
      ops,
      says: last.says,
      ...(on ? { on } : {}),
      ...(lost.length && onlyUnread(lost) ? { unread: true } : {}),
    });
  }
  return ways;
}

const movesAs = ({ by = 'hand', seed, files }: MixAs): MovesAs => ({
  by,
  ...(seed === undefined ? {} : { seed }),
  ...(files
    ? {
        files: Object.keys(files),
        sorts: Object.fromEntries(Object.values(files).map(({ id, sort }) => [id, sort])),
        shapes: shapesOf(files),
      }
    : {}),
});

function rows(page: Page, shelf: Shelf, what: string, to: string, as: MixAs): Row[] {
  const thing = page.things.find((one) => one.id === to);
  const on = to === 'page' || !page.bands.some((one) => one.id === to || one.id === thing?.band);
  const where: Where = thing
    ? { thing, record: recordAt(shelf, thing.is, thing.ver) }
    : on
      ? {}
      : { band: to };
  if (what.startsWith('t_')) return oneOnAnother(page, shelf, what, where, as);
  if (what.startsWith('f_')) return fileOn(what, where, as);
  if (what.startsWith('l_')) return listOn(page, what, where);
  if (what.startsWith('ground/')) return groundOn(what.slice(7), where);
  if (what.startsWith('paint/')) return paintOn(what.slice(6), where);
  if (what.includes('/') && !what.startsWith('facts/')) return elementOn(what, where);
  return saidOn(page, what, where);
}

/** A thing with its record, a band, or, with neither, the page. */
type Where = {
  readonly thing?: Thing;
  readonly record?: ElementRecord | undefined;
  readonly band?: string;
};

/** Beside a thing, inside a band, at the end of the page. */
const near = ({ thing, band }: Where, how = 'beside'): string =>
  thing ? `${how} ${thing.id}` : band ? `in ${band}` : 'last';
const bandOf = ({ thing, band }: Where) => thing?.band ?? band;
const besides = (where: Where) =>
  where.thing ? 'Beside it' : where.band ? 'In it' : 'On the page';

/** Where a scene of an element stands: a photo can become it. */
const SCENES = /^(wall|ground|table|desk|room|floor|back|sky|cloth|board|shelf|door|yard)$/;

function fileOn(file: string, where: Where, { files }: MixAs): Row[] {
  const { sort = 'picture', colours } = files?.[file] ?? {};
  const { thing, record } = where;
  if (sort === 'sound') return soundOn(file, where);
  if (sort === 'model') return [];
  const out: Row[] = [];
  if (thing && record) {
    if (sort !== 'ink' && fileWays(record, file, thing.fill, { sort }).length)
      out.push(into('In it', { do: 'pour', on: thing.id, from: file }));
    const scene = fieldsFor(
      record.look,
      (field) => field.kind === 'file' && field.of === 'picture',
    ).find((path) => SCENES.test(path.split('/').at(-1) as string));
    if (scene && sort === 'picture') {
      const [group, name] = scene.split('/') as [string, string?];
      out.push(
        into(
          `As its ${name ?? group}`,
          {
            do: 'look',
            on: thing.id,
            set: name ? { [group]: { [name]: file } } : { [group]: file },
          },
          `As its ${name ?? group}`,
        ),
      );
    }
    if (sort !== 'picture')
      out.push(row('Lying on it', lay(sort === 'ink' ? 'ink' : 'cut', file, `on ${thing.id}`)));
  }
  const band = bandOf(where);
  if (sort === 'picture') {
    if (thing === undefined) out.push(row(besides(where), lay('picture', file, near(where))));
    out.push(
      band
        ? into('Behind it', { do: 'band', on: band, ground: file }, 'Behind it')
        : underAll(file),
    );
    if (colours?.length) {
      const all = [...colours].slice(0, 12);
      if (thing) out.push(row('In its colours', { do: 'look', on: thing.id, colours: all }));
      out.push(row('The page in its colours', { do: 'look', colours: all }));
    }
  }
  const own = sort === 'picture' ? 'picture' : sort;
  out.push(row(besides(where), lay(own, file, near(where))));
  return out;
}

const underAll = (ground: string) =>
  into('Under the whole page', { do: 'look', ground }, 'Under the whole page');

/** One of our own things that holds this file. */
const lay = (what: 'picture' | 'cut' | 'ink' | 'sound', file: string, where: string): SaidMove => ({
  do: 'own',
  what,
  fill: { [what === 'sound' ? 'sound' : 'picture']: file },
  where,
});

function soundOn(file: string, where: Where): Row[] {
  const { thing, record } = where;
  const takesIt = record && fileWays(record, file, thing?.fill ?? {}, { sort: 'sound' }).length;
  return [
    ...(thing && takesIt ? [into('In it', { do: 'pour', on: thing.id, from: file })] : []),
    row(thing ? 'Under it' : besides(where), lay('sound', file, near(where, 'below'))),
  ];
}

function listOn(page: Page, id: string, where: Where): Row[] {
  const list = page.lists.find((one) => one.id === id);
  if (!list) return [];
  const { thing, record } = where;
  const ways = thing && record ? listWays(record, list) : [];
  return [
    ...ways.map(({ value }) => {
      const as = isPlainObject(value) && typeof value.as === 'string' ? value.as : undefined;
      const label = ways.length === 1 || !as || as === 'list' ? 'In it' : `As its ${as}`;
      return into(label, {
        do: 'pour',
        on: (thing as Thing).id,
        from: id,
        ...(as && as !== 'own' ? { as } : {}),
      });
    }),
    row(besides(where), { do: 'own', what: 'list', from: id, where: near(where) }),
  ];
}

/** Their name, their line, a song, a number: what somebody has said about themselves. */
function saidOn(page: Page, path: string, where: Where): Row[] {
  if (at(page, path) === undefined) return [];
  const { thing, record } = where;
  const on = thing?.id ?? '';
  if (path === 'facts/song' || path === 'facts/links') {
    const own = path === 'facts/song' ? 'player' : 'links';
    const cover = page.facts.song?.cover;
    const able =
      record && (isOwn(record, own) || record.recipes?.some((one) => one.takes === 'links'));
    return [
      ...(able ? [into('In it', { do: 'pour', on, from: path })] : []),
      ...(cover && own === 'player' && thing
        ? [into('With its cover', { do: 'pour', on, from: cover })]
        : []),
      row(thing ? 'Under it' : besides(where), {
        do: 'own',
        what: own,
        fill: path === 'facts/song' ? {} : { links: { $from: path } },
        where: near(where, 'below'),
        ...(path === 'facts/song' ? { from: path } : {}),
      }),
    ];
  }
  const texts = (record?.recipes ?? []).filter((one) => one.takes === 'text');
  return [
    ...(texts.length > 1
      ? texts.map(({ as }) => into(`As its ${as}`, { do: 'pour', on, from: path, as }))
      : thing
        ? [into('Written on it', { do: 'pour', on, from: path })]
        : []),
    row(thing ? 'Above it' : besides(where), {
      do: 'own',
      what: path === 'name' ? 'title' : 'words',
      from: path,
      where: near(where, 'above'),
    } as SaidMove),
  ];
}

function groundOn(ground: string, where: Where): Row[] {
  const band = bandOf(where);
  return [
    ...(band ? [into('Under this part', { do: 'band', on: band, ground }, 'Under this part')] : []),
    underAll(ground),
  ];
}

function paintOn(id: string, where: Where): Row[] {
  const paint = PAINTS.find((one) => one.id === id);
  if (!paint) return [];
  const colours = [...paint.five];
  return [
    ...(where.thing ? [row('Only this', { do: 'look', on: where.thing.id, colours })] : []),
    row('The whole page', { do: 'look', colours }),
  ];
}

function elementOn(key: string, where: Where): Row[] {
  return [
    ...(where.thing && !stays(where.thing.is)
      ? [row('It becomes this', { do: 'swap', on: where.thing.id, what: key })]
      : []),
    row(besides(where), { do: 'put', what: key, where: near(where) }),
  ];
}

/** Two things from the page. Something of the one goes into the other, or the other becomes what the one is. */
function oneOnAnother(page: Page, shelf: Shelf, id: string, where: Where, as: MixAs): Row[] {
  const one = page.things.find((it) => it.id === id);
  const record = one && recordAt(shelf, one.is, one.ver);
  if (!one || !record) return [];
  const { thing } = where;
  if (!thing) return [row(besides(where), { do: 'place', on: id, where: near(where) })];
  const has = holds(page, record, one.fill);
  const first = (sort: 'list' | 'picture' | 'sound' | 'words') =>
    has.find((bit) => bit.sort === sort)?.value;
  const [list, picture, sound, words] = [
    first('list'),
    first('picture'),
    first('sound'),
    first('words'),
  ];
  const own = isOwn(record, one.is.slice(4));
  const itsPicture =
    picture && as.files?.[picture]?.sort !== 'cut' ? fileOn(picture, where, as) : [];
  return [
    ...(list ? listOn(page, list, where).filter(({ label }) => label !== 'Beside it') : []),
    ...itsPicture.filter(({ label }) => !['Beside it', 'The page in its colours'].includes(label)),
    ...(sound ? [into('With its sound', { do: 'pour', on: thing.id, from: sound })] : []),
    ...(['own/picture', 'own/cut', 'own/ink'].includes(one.is)
      ? [row('Lying on it', { do: 'place', on: id, where: `on ${thing.id}` })]
      : []),
    ...(words && !list && !picture
      ? [into('Its words on it', { do: 'words', on: thing.id, to: words })]
      : []),
    ...(own || one.is === thing.is || stays(thing.is)
      ? []
      : [
          row('Becomes one too', {
            do: 'swap',
            on: thing.id,
            what: one.is,
          }),
        ]),
  ];
}

const writes = (record: ElementRecord) =>
  fieldsFor(record.fill, (one) => one.kind === 'text' || one.kind === 'long_text').length > 0;

/** Everything a list, a photo, a sound or a word can go into: what lights up while somebody holds it. */
export function takers(
  page: Page,
  shelf: Shelf & {
    readonly cards?: readonly {
      readonly key: string;
      readonly pours: readonly string[];
      readonly waits?: true;
    }[];
  },
  what: string,
  as: MixAs = {},
): { readonly things: readonly string[]; readonly elements: readonly string[] } {
  const sort = what.startsWith('f_') ? (as.files?.[what]?.sort ?? 'picture') : undefined;
  const list = page.lists.find((one) => one.id === what);
  const into = page.things.filter((thing) => {
    const record = recordAt(shelf, thing.is, thing.ver);
    if (!record || thing.id === what) return false;
    if (sort) return sort !== 'model' && fileWays(record, what, thing.fill, { sort }).length > 0;
    if (list) return listWays(record, list).length > 0;
    if (what === 'facts/song') return isOwn(record, 'player');
    if (what === 'facts/links')
      return isOwn(record, 'links') || !!record.recipes?.some((one) => one.takes === 'links');
    if (/^(ground|paint)\//.test(what)) return true;
    if (/^(name|line|facts\/)/.test(what)) return writes(record);
    const where: Where = { thing, record };
    const rows = what.startsWith('t_')
      ? oneOnAnother(page, shelf, what, where, as)
      : elementOn(what, where);
    // worked out without trying any of it: this is asked of everything at once, while something is in somebody's hand
    return rows.some(({ moves: [move] }) => {
      if (move?.do === 'swap') {
        const next = recordAt(shelf, move.what);
        const got = next && carry(page, record, thing.fill, next);
        return !!next && !!got && !got.lost.length && !missing(next, got.fill).length;
      }
      if (move?.do === 'words') return writes(record);
      return move?.do === 'pour' || move?.do === 'place' || (move?.do === 'look' && !!move.on);
    });
  });
  const sorts: Readonly<Record<string, readonly string[]>> = {
    picture: ['picture', 'pictures'],
    cut: ['cut', 'picture'],
    sound: ['sound'],
    list: ['list'],
    'facts/links': ['links'],
    'facts/song': ['song'],
  };
  const kind = sort ?? (list ? 'list' : what);
  const pours = Object.hasOwn(sorts, kind) ? (sorts[kind] as readonly string[]) : ['text'];
  return {
    things: into.map((one) => one.id),
    elements: (shelf.cards ?? [])
      .filter(
        (card) =>
          !card.waits && card.pours.some((one) => pours.includes(one.split(':')[0] as string)),
      )
      .map((card) => card.key),
  };
}
