import type { Card, ElementRecord, Recipe } from './types.ts';

export const nameOf = (key: string, version: number) => `${key}@${version}`;

/** What somebody looks for. Several words of one kind mean "one of these"; several kinds mean "all of these". */
export type Look = {
  job?: string | readonly string[];
  mood?: string | readonly string[];
  colour?: string | readonly string[];
  goes?: string | readonly string[];
  group?: string | readonly string[];
  loud?: string | readonly string[];
  /** Who or what it is for: looks through what it suits, goes with and does. */
  for?: string | readonly string[];
  /** Only what a list, a picture or a sound can be poured into. */
  takes?: string;
  /** Also those that wait for a later version. */
  waiting?: boolean;
};

const many = (one: string | readonly string[] | undefined): readonly string[] =>
  one === undefined ? [] : typeof one === 'string' ? [one] : one;
const hits = (have: readonly string[] | string | undefined, want: readonly string[]) =>
  want.length === 0 || many(have).some((word) => want.includes(word));

export function find<T extends Card>(cards: readonly T[], look: Look = {}): T[] {
  const people = many(look.for).map((word) => word.toLowerCase());
  return cards.filter(
    (card) =>
      (look.waiting || !card.waits) &&
      hits(card.job, many(look.job)) &&
      hits(card.mood, many(look.mood)) &&
      hits(card.colour, many(look.colour)) &&
      hits(card.goes, many(look.goes)) &&
      hits(card.group, many(look.group)) &&
      hits(card.loud, many(look.loud)) &&
      (!look.takes || card.pours.some((pour) => pour.startsWith(`${look.takes}:`))) &&
      (people.length === 0 ||
        people.some((word) =>
          [card.does, card.says, ...(card.suits ?? []), ...(card.goes ?? []), ...(card.bound ?? [])]
            .join(' ')
            .toLowerCase()
            .includes(word),
        )),
  );
}

export type Shelf = {
  readonly cards: readonly Card[];
  get(key: string, version?: number): ElementRecord | undefined;
  find(look?: Look): Card[];
};

/** A shelf over the records somebody holds: all of them on the server, those of one page in a browser. */
export function shelfOf(records: Iterable<ElementRecord>, cards?: readonly Card[]): Shelf {
  const held = new Map<string, ElementRecord>();
  const newest = new Map<string, ElementRecord>();
  for (const record of records) {
    held.set(nameOf(record.key, record.version), record);
    const last = newest.get(record.key);
    if (!last || last.version < record.version) newest.set(record.key, record);
  }
  const all = cards ?? [...newest.values()].map(cardOf);
  return {
    cards: all,
    get: (key, version) =>
      version === undefined ? newest.get(key) : held.get(nameOf(key, version)),
    find: (look) => find(all, look),
  };
}

const shortOf = (record: ElementRecord, sort: Recipe['takes']) =>
  (record.recipes ?? [])
    .filter((recipe) => recipe.takes === sort)
    .map(({ as, to, least, most, needs, sorts }) => ({
      as,
      to,
      ...(least === undefined ? {} : { least }),
      ...(most === undefined ? {} : { most }),
      ...(needs?.length ? { needs } : {}),
      ...(sorts?.length ? { sorts } : {}),
    }));

export function cardOf(record: ElementRecord): Card {
  const { key, version, name, says } = record;
  const kept = {
    group: record.group,
    suits: record.suits,
    job: record.job,
    kind: record.kind,
    mood: record.mood,
    colour: record.colour,
    goes: record.goes,
    loud: record.loud,
    does: record.does,
    size: record.size,
    clear: record.clear,
    heavy: record.heavy,
    still: record.still,
    bound: record.bound,
    remix: record.remix,
    example: record.example,
    waits: record.waits,
    bytes: record.bytes,
  };
  const lists = shortOf(record, 'list');
  const pictures = shortOf(record, 'pictures');
  // a small element has its signs together; a core one has a field for each thing it says
  const words = record.small
    ? record.fill.words?.kind === 'group'
      ? record.fill.words.fields
      : {}
    : record.fill;
  const sign = Math.max(
    0,
    ...Object.values(words).map((one) => (one.from === 'name' && 'max' in one && one.max) || 0),
  );
  return {
    key,
    version,
    name,
    says,
    ...(Object.fromEntries(
      Object.entries(kept).filter(([, value]) => value !== undefined),
    ) as typeof kept),
    pours: (record.recipes ?? []).map((recipe) => `${recipe.takes}:${recipe.as}`),
    ...(lists.length > 0 ? { lists } : {}),
    ...(pictures.length > 0 ? { pictures } : {}),
    ...(record.starts.length === 0 ? { whole: true as const } : {}),
    ...(sign > 0 ? { sign } : {}),
  };
}

/** Where a file of an element is served. `base` is only for a test bench. */
export const embedAt = (key: string, version: number, file: string, base = '/embed') =>
  `${base}/${key}/${version}/${file}`;

/** The still that fits a box this wide. */
export function stillAt(
  record: Pick<ElementRecord, 'key' | 'version' | 'still' | 'size'>,
  width: number,
  base?: string,
): string | null {
  const wide = width >= (record.size?.turn ?? 640);
  const file =
    (wide ? record.still?.wide : record.still?.narrow) ??
    record.still?.narrow ??
    record.still?.wide;
  return file ? embedAt(record.key, record.version, file, base) : null;
}
