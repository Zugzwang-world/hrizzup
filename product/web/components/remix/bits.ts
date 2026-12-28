import type { FileFacts, Page } from '@hrizzup/page';
import { GROUND_NAMES, GROUNDS, PAINTS } from '@hrizzup/remix';
import { words } from '@/content/words/remix.ts';

/** Something somebody can take in their hand and lay on something else. `what` is what `mix` calls it. */
export type Bit = {
  what: string;
  label: string;
  /** What it says, or the first things in it. */
  says?: string;
  picture?: FileFacts;
  five?: readonly string[];
};
export type Bits = { id: 'lists' | 'you' | 'files' | 'grounds' | 'paints'; all: readonly Bit[] };

const { bits } = words.pour;

/** The first of them, as far as they go into a line or two. */
const some = (names: readonly string[]): string =>
  names.slice(0, 3).join(', ') + (names.length > 3 ? ' …' : '');

/** Everything on somebody's page that could go into something else: their lists, what they said about themselves, their files. */
export function bitsOf(page: Page, files: Readonly<Record<string, FileFacts>>): Bits[] {
  const { song, links, place, phone, mail } = page.facts;
  const you: (Bit | undefined)[] = [
    page.name ? { what: 'name', label: bits.name, says: page.name } : undefined,
    page.line ? { what: 'line', label: bits.line, says: page.line } : undefined,
    song ? { what: 'facts/song', label: bits.song, says: song.title } : undefined,
    links?.length
      ? { what: 'facts/links', label: bits.links, says: some(links.map((one) => one.says)) }
      : undefined,
    ...(
      [
        ['place', place?.words],
        ['phone', phone],
        ['mail', mail],
      ] as const
    ).map(([name, is]) =>
      typeof is === 'string' && is
        ? { what: `facts/${name}`, label: bits[name], says: is }
        : undefined,
    ),
  ];
  const all: Bits[] = [
    {
      id: 'lists',
      all: page.lists
        .filter((one) => one.items.length > 0)
        .map(({ id, name, items }) => ({
          what: id,
          label: name || bits.list,
          says: some(items.map((one) => one.name).filter(Boolean)),
        })),
    },
    { id: 'you', all: you.filter((one) => one !== undefined) },
    {
      id: 'files',
      all: Object.values(files)
        .filter((one) => one.sort !== 'model')
        .map((one) => ({
          what: one.id,
          label: saidOf(page, one.id) ?? bits[one.sort as 'picture'],
          picture: one,
        })),
    },
    {
      id: 'grounds',
      all: GROUND_NAMES.map((is) => ({ what: `ground/${is}`, label: GROUNDS[is].label })),
    },
    {
      id: 'paints',
      all: PAINTS.map(({ id, label, five }) => ({ what: `paint/${id}`, label, five })),
    },
  ];
  return all.filter((one) => one.all.length > 0);
}

/** The pictures on somebody's page, each by what they call it, with its smallest print. */
export function picturesOf(page: Page, files: Readonly<Record<string, FileFacts>>) {
  const used = JSON.stringify([page.things, page.lists]);
  return Object.values(files)
    .filter((one) => one.sort === 'picture' && one.url && used.includes(`"${one.id}"`))
    .map((one) => {
      const says = saidOf(page, one.id);
      const small = one.sizes?.[0]?.[1];
      return { id: one.id, url: one.url, ...(small ? { small } : {}), ...(says ? { says } : {}) };
    });
}

/** What somebody wrote under a picture, or beside it in a list: that is what they call it. */
function saidOf(page: Page, file: string): string | undefined {
  const look = (value: unknown): string | undefined => {
    if (typeof value !== 'object' || value === null) return undefined;
    const { picture, sound, says, name, alt } = value as Record<string, unknown>;
    if (picture === file || sound === file) {
      const said = [says, name, alt].find((one) => typeof one === 'string' && one);
      if (typeof said === 'string') return said;
    }
    for (const one of Object.values(value)) {
      const said = look(one);
      if (said) return said;
    }
    return undefined;
  };
  return look(page.things.map((one) => one.fill)) ?? look(page.lists);
}
