import type { Band, FileFacts, Json, Page, Thing } from '@hrizzup/page';
import { pictures } from './pictures.ts';
import { sounds } from './sounds.ts';

/** One thing of an example, without the parts that are worked out: its id, its band and its version. */
type Piece = Pick<Thing, 'is'> &
  Partial<Pick<Thing, 'span' | 'at' | 'tie' | 'does' | 'from'>> & {
    fill: { [key: string]: Json };
    look?: { [key: string]: Json };
  };

/** One band of an example. */
export type Lines = Partial<Omit<Band, 'id' | 'way' | 'hidden'>> & {
  way: Band['way'];
  things: Piece[];
};

type Draft = Pick<Page, 'kind' | 'name' | 'line' | 'look'> &
  Partial<Pick<Page, 'facts' | 'lists' | 'rooms' | 'open' | 'gift'>> & { bands: Lines[] };

export type Example = {
  /** The word in its address, and what the seed script knows it by. */
  word: string;
  /** What this person or place does, in a few words, as it stands under its window on the front. */
  what: string;
  page: Page;
  files: Record<string, FileFacts>;
  /** Other examples who scanned this one's code and left a line, by their word. */
  met: readonly { who: string; line: string; day: string; place: string }[];
};

/** Numbers an example's bands and things, always the same way, so a seed run twice changes nothing. */
export function example(
  word: string,
  what: string,
  { bands, ...draft }: Draft,
  met: Example['met'] = [],
): Example {
  const mark = word
    .replace(/[^a-z0-9]/g, '')
    .padEnd(5, '0')
    .slice(0, 5);
  let count = 0;
  const things: Thing[] = [];
  const laid = bands.map(({ things: pieces, room = '', ...band }, at): Band => {
    const id = `b_${mark}${String(at + 1).padStart(3, '0')}`;
    for (const { look = {}, ...piece } of pieces) {
      count += 1;
      things.push({
        id: `t_${mark}${String(count).padStart(3, '0')}`,
        band: id,
        ver: 1,
        ...piece,
        look,
      });
    }
    return { id, room, ...band };
  });
  const page: Page = {
    v: 2,
    facts: {},
    lists: [],
    rooms: [],
    open: true,
    ...draft,
    bands: laid,
    things,
  };
  const text = JSON.stringify(page);
  const files = Object.fromEntries(
    Object.values<FileFacts>({ ...pictures, ...sounds })
      .filter((file) => text.includes(`"${file.id}"`))
      .map((file) => [file.id, file]),
  );
  return { word, what, page, files, met };
}

/** The plain look an example starts from; each one says what is different about it. */
export function look(
  colours: Page['look']['colours'],
  text: Page['look']['text'],
  more: Partial<Page['look']> = {},
): Page['look'] {
  return {
    ground: { sort: 'plain' },
    colours,
    light: 'day',
    letters: { way: 'plain', set: 'plain' },
    hand: 'annie',
    text,
    tie: 'bare',
    dials: { night: 50, messy: 50, loud: 50, worn: 50 },
    ...more,
  };
}

/** Items of a list, with ids that stay. */
export const items = <T extends { name: string }>(list: T[]) =>
  list.map((one, at) => ({ id: `i_${String(at + 1).padStart(2, '0')}`, ...one }));
