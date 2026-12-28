import { type ElementRecord, fileId } from '@hrizzup/page';
import { at } from './apply.ts';
import { type FileSort, fileWays, linksInto, listWays, missing } from './carry.ts';
import { type Desk, No, type Shapes } from './desk.ts';
import { pouredFrom, without, withValue } from './fill.ts';
import { whatIs, whatThere } from './names.ts';
import type { Band, Json, List, Page, Thing } from './page.ts';
import { isOwn, recordAt } from './record.ts';
import { clean, fieldAt, firstWords, isFrom, settle, sourcesOf } from './settle.ts';

export type MovesAs = {
  /** Who does it. A person's AI may not touch the working part of a core element, and says where facts come from. */
  readonly by?: 'hand' | 'code' | 'ai';
  /** For the same ids every time, in pictures and tests. */
  readonly seed?: string;
  /** Where the owner lives, for opening hours that come without a zone: "Asia/Bangkok". */
  readonly zone?: string;
  /** Their files, if known: then nothing else gets in. */
  readonly files?: readonly string[];
  /** What those files are. Unknown ones are taken for photos. */
  readonly sorts?: { readonly [file: string]: FileSort };
  /** How tall each photo is for its width. An unknown one is taken for a square. */
  readonly shapes?: Shapes;
  /** What "it" is: the last thing made or changed. */
  readonly it?: string;
};

export type Done = { says: string; note?: string; made?: string[]; on?: string };

export const bytes = (one: unknown) => new TextEncoder().encode(JSON.stringify(one)).length;

/** A line for the history: at most 80 letters, no break in it. */
export function line(text: string): string {
  const all = [...clean(text).replace(/\s+/g, ' ')];
  if (all.length <= 80) return all.join('');
  return `${all
    .slice(0, 79)
    .join('')
    .replace(/\s+\S*$/, '')}…`;
}
export const short = (text: string, most = 32) => {
  const all = [...text.replace(/\s+/g, ' ').trim()];
  return all.length <= most
    ? all.join('')
    : `${all
        .slice(0, most - 1)
        .join('')
        .trimEnd()}…`;
};
// finding what is meant

export function thingOf(desk: Desk, said: string): Thing {
  const found = whatIs(desk.page, desk.shelf, said, ['thing', 'list']);
  if (found && 'thing' in found) return found.thing;
  if (found && 'list' in found) {
    const shows = desk.page.things.find((one) =>
      JSON.stringify(one.fill ?? {}).includes(`"lists/${found.list.id}"`),
    );
    if (shows) return shows;
  }
  throw new No(
    'gone',
    `I don’t find “${short(said)}” on the page. There is: ${whatThere(desk.page, desk.shelf)}.`,
  );
}

export function bandOf(desk: Desk, said: string): Band {
  const found = whatIs(desk.page, desk.shelf, said, ['band', 'thing', 'list']);
  if (found && 'band' in found) return found.band;
  return desk.band(thingOf(desk, said).band);
}

export function listOf(desk: Desk, said: string): List {
  const found = whatIs(desk.page, desk.shelf, said, ['list']);
  if (found && 'list' in found) return found.list;
  const lists = desk.page.lists.map((one) => `${one.id} (${one.name})`).join(', ');
  throw new No(
    'gone',
    `There is no list “${short(said)}”. ${lists ? `There is: ${lists}.` : 'There are no lists yet.'}`,
  );
}

export const isAi = (as: MovesAs) => as.by !== 'hand' && as.by !== 'code';
/** Somebody's own words, not only that there are some. */
export const told = (said: string | undefined, as: MovesAs) =>
  !isAi(as) || (/[\p{L}\p{N}]/u.test(said ?? '') && clean(said ?? '').length > 1);
/** Words that have to be there: a name, an address. */
export const needed = (value: unknown, max: number, what: string): string => {
  const words = String(orSay(settle({ kind: 'text', max }, value, what)));
  if (!/[^\p{Z}\p{C}]/u.test(words)) throw new No('shape', `“${what}” needs words.`);
  return words;
};

/** Core elements work the way their maker built them: a person's AI may dress them, not rebuild them. */
export function mayRebuild(record: ElementRecord, as: MovesAs): void {
  if (isAi(as) && record.remix === 'look') {
    throw new No(
      'locked',
      `“${record.name}” is theirs to fill, in its own panel. You can change its look and where it stands.`,
    );
  }
}

export function recordFor(desk: Desk, key: string): ElementRecord {
  const whole = key.trim().toLowerCase();
  const record = recordAt(desk.shelf, whole) ?? recordAt(desk.shelf, `own/${whole}`);
  if (!record) {
    throw new No(
      'gone',
      `“${short(key, 60)}” isn’t on the shelf. Look with find, or use one of the page’s own things.`,
    );
  }
  if (record.waits) {
    throw new No(
      'locked',
      `“${record.name}” needs what visitors leave in it, which pages can’t hold yet. Take another.`,
    );
  }
  return record;
}

export const orSay = <T>(got: { readonly ok: T } | { readonly no: string }, help = ''): T => {
  if ('no' in got) throw new No('shape', `${got.no}${help}`);
  return got.ok;
};

export function theirs(file: string, as: MovesAs): string {
  const id = file.trim().replace(/^files\//, '');
  if (!fileId.safeParse(id).success) {
    throw new No(
      'shape',
      `“${short(file)}” isn’t one of their files. Those look like f_…. Ask them for the picture.`,
    );
  }
  if (as.files && !as.files.includes(id))
    throw new No('gone', `There is no file ${id}. Ask them for the picture.`);
  return id;
}

/** Every file inside a value has to be one of theirs. */
export function onlyTheirs(value: Json, as: MovesAs): void {
  if (as.files)
    for (const [file] of JSON.stringify(value ?? null).matchAll(/f_[A-Za-z0-9]{16}(?=")/g))
      theirs(file, as);
}

/** What can be poured, whatever it is called. */
type Source = { list: List } | { file: string; sort?: FileSort | undefined } | { path: string };
export function sourceOf(desk: Desk, said: string, as: MovesAs): Source {
  const id = said.trim();
  if (/^(files\/)?f_/i.test(id)) {
    const file = theirs(id, as);
    return { file, sort: as.sorts?.[file] };
  }
  if (/^(name|line)$/i.test(id)) return { path: id.toLowerCase() };
  const fact = /^(?:facts\/)?(phone|mail|song|links|place)$/i.exec(id)?.[1]?.toLowerCase();
  if (
    fact &&
    at(desk.page, `facts/${fact}`) !== undefined &&
    !desk.page.lists.some((one) => one.name.toLowerCase() === fact)
  ) {
    return { path: fact === 'place' ? 'facts/place/words' : `facts/${fact}` };
  }
  if (fact && id.includes('/'))
    throw new No('gone', `They haven’t said their ${fact} yet. Ask them.`);
  return { list: listOf(desk, id) };
}

/** Where it goes in and what stands there then, looked at as strictly as anything that is typed. */
export function pourInto(
  desk: Desk,
  record: ElementRecord,
  fill: Json,
  source: Source,
  as_?: string,
): Json {
  const { path, value } = placeFor(desk.page, record, fill, source, as_);
  if (!path) return value;
  if (isFrom(value)) {
    const field = fieldAt(record.fill, path);
    if (!field)
      throw new No('shape', `“${record.name}” has no “${short(path)}”. ${takesWhat(record)}`);
    orSay(settle(field, value, path, sourcesOf(desk.page, record)));
  }
  const above = pouredFrom(fill, path);
  if (above?.below && fieldAt(record.fill, path.split('/')[0] as string)?.kind === 'list') {
    throw new No(
      'shape',
      `“${record.name}” is filled from ${above.from}. Change it there with {"do":"list"}, and it changes here too.`,
    );
  }
  // what was poured in as a whole gives way to what is poured in now
  return withValue(
    record.fill,
    above?.below ? without(fill, path.slice(0, -above.below.length - 1)) : fill,
    path,
    value,
  );
}

function placeFor(
  page: Page,
  record: ElementRecord,
  fill: Json,
  source: Source,
  as_?: string,
): { path: string; value: Json } {
  const nowhere = (what: string) =>
    new No('shape', `“${record.name}” has no place for ${what}. ${takesWhat(record)}`);
  if ('list' in source) {
    const [to] = listWays(record, source.list, as_);
    if (!to) {
      const recipe = record.recipes?.find((one) => one.takes === 'list');
      const { least = 1 } = recipe ?? {};
      if (recipe && source.list.items.length < least) {
        throw new No(
          'shape',
          `“${record.name}” needs at least ${least} entries, and “${source.list.name}” has ${source.list.items.length}.`,
        );
      }
      if (recipe?.needs?.length) {
        throw new No(
          'shape',
          `“${record.name}” needs ${recipe.needs.join(' and ')} on most entries of “${source.list.name}”.`,
        );
      }
      throw nowhere('a list');
    }
    return to;
  }
  if ('file' in source) {
    const [to] = fileWays(record, source.file, fill, { as: as_, sort: source.sort });
    if (!to) throw nowhere(source.sort === 'sound' ? 'a sound' : 'a photo');
    return to;
  }
  if (source.path === 'facts/song' && isOwn(record, 'player'))
    return { path: '', value: { $from: 'facts/song' } };
  if (source.path === 'facts/links') {
    if (isOwn(record, 'links')) return { path: 'links', value: { $from: 'facts/links' } };
    const to = linksInto(record, page.facts.links);
    if (!to) throw nowhere('links');
    return to;
  }
  const recipe = record.recipes?.find(
    (one) => one.takes === 'text' && (!as_ || one.as === as_ || one.to === as_),
  );
  const path =
    as_ && fieldAt(record.fill, as_) ? as_ : (recipe?.to ?? firstWords(record.fill, record.about));
  if (!path) throw nowhere('words');
  return { path, value: { $from: source.path } };
}

export function takesWhat(record: ElementRecord): string {
  const names = Object.keys(record.fill);
  return names.length ? `It has: ${names.join(', ')}.` : 'It takes nothing.';
}

export function stillEmpty(record: ElementRecord, fill: Json): string | undefined {
  const all = missing(record, fill);
  if (!all.length) return undefined;
  return `Visitors don’t see it until it has: ${all.map(({ path, ask }) => `${path} (${ask})`).join(', ')}.`;
}
