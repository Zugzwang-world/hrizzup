import {
  type FileFacts,
  type Item,
  isObject,
  type Json,
  type JsonObject,
  type Page,
  type Records,
  resolve,
  type Thing,
  valueAt,
} from '@hrizzup/page';

/** A photograph worth printing, with the part of it that matters and how large it may stand before it turns to dots. */
export type Shot = {
  file: string;
  /** Width divided by height. */
  shape: number;
  /** The widest it can be printed, in millimetres. */
  most: number;
  alt: string;
  says: string;
  /** A thing cut out of its photograph: it has no edges. */
  cut?: true;
};
export type Drawing = { fill: Json; shape: number };
export type Row = Pick<Item, 'name' | 'note' | 'price' | 'when' | 'picture'>;
export type Table = { name: string; rows: Row[] };
export type Fact = { what: 'place' | 'hours' | 'phone' | 'mail'; lines: string[] };

/** What a page has that is worth paper. Only what the page itself says: nothing is written for anybody. */
export type Matter = {
  kind: Page['kind'];
  name: string;
  line: string;
  /** The page's own first large words, when they are something else than its name. */
  shout: string;
  /** Its first few sentences. */
  said: string;
  /** What somebody can come to them for. */
  asks: string[];
  shots: Shot[];
  drawings: Drawing[];
  tables: Table[];
  facts: Fact[];
  /** Which of the page's colours are dark: what is drawn in black can't be seen on those. */
  dark: { ground: boolean; paper: boolean; ink: boolean; accent: boolean; second: boolean };
};

/** Printed at arm's length a photograph needs about this many dots to the inch; below it, it is made smaller instead. */
const LEAST_DOTS = 150;
const INCH = 25.4;

const textOf = (value: Json | undefined): string => (typeof value === 'string' ? value.trim() : '');

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

/** The week on as few lines as it takes: "Mon to Fri, 08:00 to 18:00". Days it is closed are left out. */
export function hoursLines(week: NonNullable<Page['facts']['hours']>['week']): string[] {
  const lines: { from: number; to: number; says: string }[] = [];
  for (let day = 0; day < 7; day += 1) {
    const says = (week[day] ?? []).map(([from, to]) => `${from} to ${to}`).join(' and ');
    const last = lines.at(-1);
    if (last?.says === says) last.to = day;
    else lines.push({ from: day, to: day, says });
  }
  return lines
    .filter(({ says }) => says)
    .map(({ from, to, says }) => {
      if (from === 0 && to === 6) return `Every day, ${says}`;
      const days =
        to === from ? DAYS[from] : `${DAYS[from]} ${to - from > 1 ? 'to' : 'and'} ${DAYS[to]}`;
      return `${days}, ${says}`;
    });
}

/** Whether a colour is nearer to black than to white, as an eye sees it. */
function isDark(colour = ''): boolean {
  const [r = 255, g = 255, b = 255] = [1, 3, 5].map(
    (at) => Number.parseInt(colour.slice(at, at + 2), 16) || 0,
  );
  return 0.2126 * r ** 2.2 + 0.7152 * g ** 2.2 + 0.0722 * b ** 2.2 < 0.2 * 255 ** 2.2;
}

function factsOf({ facts }: Page): Fact[] {
  const { place, hours, phone, mail } = facts;
  const all: Fact[] = [
    {
      what: 'place',
      lines: (place?.words ?? '')
        .split('\n')
        .slice(0, 5)
        .map((line) => shorten(line.trim(), 60)),
    },
    { what: 'hours', lines: hours ? hoursLines(hours.week) : [] },
    { what: 'phone', lines: [phone ?? ''] },
    { what: 'mail', lines: [mail ?? ''] },
  ];
  return all
    .map(({ what, lines }) => ({ what, lines: lines.map((line) => line.trim()).filter(Boolean) }))
    .filter(({ lines }) => lines.length > 0);
}

/** The first sentences, whole ones, until there are about `most` letters. */
export function firstWords(text: string, most: number): string {
  const [first = ''] = text.split(/\n\s*\n/);
  // A sentence ends where a space follows, or nothing: not at the dot of 3.50 or of 8.30 pm. Japanese and Chinese need no space.
  const ends = /\S.*?(?:(?:[.!?…]+["”’)]*(?=\s|$)|[。！？]+[」』）]*)\s*|$)/g;
  const sentences = first.replace(/\s+/g, ' ').match(ends) ?? [];
  let said = '';
  for (const sentence of sentences) {
    if (said && (said + sentence).trimEnd().length > most) break;
    said += sentence;
  }
  said = said.trim();
  return said.length <= most * 1.4 ? said : '';
}

/** The first sentences, or where one is longer than there is room for: its first words. */
export function shorten(text: string, most: number): string {
  if (text.length <= most) return text;
  const whole = firstWords(text, most);
  if (whole && whole.length <= most) return whole;
  const words = text.slice(0, most).replace(/[\s.,;:!?]*\S*$/, '');
  // Japanese, Chinese and Thai write without spaces, and a word may be longer than the room: then it is cut where the room ends.
  return `${words.length > most / 2 ? words : [...text].slice(0, most).join('')}…`;
}

/** What a line of a list may hold on paper, in letters: a page has room for a whole paragraph there, a flyer hasn't. */
const COLUMNS = { name: 90, note: 90, price: 18, when: 24, picture: 40 } as const;
type Column = keyof typeof COLUMNS;
const columns = Object.keys(COLUMNS) as Column[];

/** Which of an item's fields say what a column says: the first one that says anything. */
type Fields = Partial<Record<string, string[]>>;

function rowOf(item: Json, fields: Fields): Row | undefined {
  if (!isObject(item) || item.off === true) return undefined;
  const row: Partial<Record<Column, string>> = {};
  for (const column of columns) {
    const said = (fields[column] ?? []).map((field) => textOf(item[field])).find(Boolean) ?? '';
    const words = shorten(said, COLUMNS[column]);
    if (words) row[column] = words;
  }
  return row.name ? { ...row, name: row.name } : undefined;
}

/**
 * The list a thing shows: one of the page's own, or one that was poured into an element, read back out by the element's own recipe.
 * Only what the thing shows of it: a price the page keeps to itself isn't printed either.
 */
function tableOf(page: Page, thing: Thing, shelf: Records | undefined): Table | undefined {
  const record = shelf?.get(thing.is, thing.ver);
  const fill = resolve(page, thing, record);
  const read = (items: Json | undefined, fields: Fields) =>
    Array.isArray(items) ? items.flatMap((item) => rowOf(item, fields) ?? []) : [];
  if (thing.is === 'own/list') {
    const { title, items } = isObject(fill) ? fill : ({} as JsonObject);
    // The page draws the items' own photographs in one of its four ways only.
    const as = isObject(thing.look) ? thing.look.as : undefined;
    const shown = columns.filter((column) => column !== 'picture' || as === 'pictures');
    const fields = Object.fromEntries(shown.map((column) => [column, [column]]));
    return { name: textOf(title), rows: read(items, fields) };
  }
  // An element may take the same list in several ways (by the hour, by the day): what any of them pours is what may stand there.
  const poured = new Map<string, Fields>();
  for (const { takes, to, map = {} } of record?.recipes ?? []) {
    if (takes !== 'list') continue;
    const fields = poured.get(to) ?? {};
    poured.set(to, fields);
    for (const [field, from] of Object.entries(map)) {
      // Joined from several, or with something else in its place where the person said nothing: that isn't theirs to print.
      const column =
        typeof from === 'string' ? from : from.else === undefined ? from.of : undefined;
      if (typeof column === 'string') fields[column] = [...(fields[column] ?? []), field];
    }
  }
  for (const [to, fields] of poured) {
    const rows = read(valueAt(fill, to), fields);
    if (rows.length > 0) return { name: '', rows };
  }
  return undefined;
}

/**
 * Reads a page for what can stand on paper: the page **as the link that is printed shows it** (`shown()`), since a flyer hangs where
 * everybody can read it. With the shelf, the lists its elements show are read as well.
 */
export function matterOf(
  page: Page,
  files: Readonly<Record<string, FileFacts>>,
  shelf?: Records,
): Matter {
  const shots: Shot[] = [];
  const drawings: Drawing[] = [];
  const titles: string[] = [];
  const texts: string[] = [];
  const shoot = (value: Json | undefined, alt = '', says = '') => {
    const file = files[textOf(value)];
    if (!file || !(file.sort === 'picture' || file.sort === 'cut' || file.sort === 'ink')) return;
    if (shots.some((shot) => shot.file === file.id)) return;
    const { wide = 0, tall = 0 } = file;
    if (wide < 400 || tall < 300) return;
    shots.push({
      file: file.id,
      shape: wide / tall,
      most: (wide / LEAST_DOTS) * INCH,
      alt: alt || says,
      says,
      ...(file.sort === 'picture' ? {} : { cut: true as const }),
    });
  };

  const order = new Map(page.bands.map(({ id }, at) => [id, at]));
  const seen = page.things
    .filter(({ band, hidden }) => {
      const lies = page.bands[order.get(band) ?? -1];
      return lies && !hidden && !lies.hidden;
    })
    .toSorted((a, b) => (order.get(a.band) ?? 0) - (order.get(b.band) ?? 0));
  for (const thing of seen) {
    const fill = resolve(page, thing);
    if (!isObject(fill)) continue;
    if (thing.is === 'own/title') titles.push(textOf(fill.text));
    if (thing.is === 'own/words') texts.push(textOf(fill.text));
    if (thing.is === 'own/ink' && Array.isArray(fill.lines) && fill.lines.length > 0) {
      const tall = typeof fill.tall === 'number' && fill.tall > 0 ? fill.tall : 600;
      drawings.push({ fill, shape: 1000 / tall });
    }
    shoot(fill.picture, textOf(fill.alt), textOf(fill.says));
    if (Array.isArray(fill.pictures)) {
      for (const one of fill.pictures) {
        if (isObject(one)) shoot(one.picture, textOf(one.alt), textOf(one.says));
        else shoot(one);
      }
    }
  }
  const tables = seen
    .flatMap((thing) => tableOf(page, thing, shelf) ?? [])
    .filter(({ rows }) => rows.length > 0);
  for (const { rows } of tables)
    for (const row of rows) shoot(row.picture ?? null, row.name, row.name);

  const [first = ''] = titles;
  const [ground, paper, ink, accent, second] = page.look.colours.map(isDark) as [
    boolean,
    boolean,
    boolean,
    boolean,
    boolean,
  ];
  return {
    kind: page.kind,
    name: page.name.trim(),
    line: page.line.trim(),
    shout: first && first !== page.name.trim() && first.length <= 40 ? first : '',
    said: texts.map((text) => firstWords(text, 220)).find((text) => text.length >= 24) ?? '',
    asks: (page.facts.for ?? []).map((one) => one.trim()).filter(Boolean),
    shots,
    drawings,
    tables,
    facts: factsOf(page),
    dark: { ground, paper, ink, accent, second },
  };
}
