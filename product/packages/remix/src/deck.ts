import { chance, nameOf } from '@hrizzup/letters';
import type { FileFacts } from '@hrizzup/page';
import type { Card as ShelfCard } from '@hrizzup/shelf';
import { shapesOf } from './desk.ts';
import { four, photosOf } from './four.ts';
import { worth } from './holds.ts';
import { type Asks, DECK, type DeckCard, isActing, type Table } from './ideas/cards.ts';
import { type Answer, together } from './moves.ts';
import type { Op, Page, Thing } from './page.ts';
import type { Shelf } from './record.ts';
import type { SaidMove } from './vocabulary.ts';

/** A card that was drawn, and what it does to this page. */
export type Dealt = {
  readonly id: string;
  /** What stands on it. */
  readonly says: string;
  /** What it does, at once. A card that asks for something only a person can bring does nothing. */
  readonly ops: readonly Op[];
  /** The line in the history. */
  readonly line: string;
  /** What to look at. */
  readonly on?: string;
  readonly asks?: Asks;
  readonly hint?: string;
};
export type DeckAs = {
  /** One hand of cards: the same seed shuffles the same way. */
  readonly seed?: string;
  /** The ids that were drawn already, in their order. */
  readonly shown?: readonly string[];
  readonly files?: Readonly<Record<string, FileFacts>>;
  /** The further page that is open; the front without it. A card never changes something they can't see. */
  readonly room?: string;
};

const coins = (seed: string) => {
  const from = Number.parseInt(nameOf(seed).slice(1, 8), 36);
  let n = 0;
  return () => chance(n++, 11, from);
};
const shuffled = <T>(all: readonly T[], next: () => number): T[] =>
  all
    .map((one) => ({ one, at: next() }))
    .sort((a, b) => a.at - b.at)
    .map(({ one }) => one);

/**
 * The next card. All that do something here go by before one comes again, and then it comes out differently. A card that can't do
 * anything on this page, or would lose something of theirs, is put under the pile. Undefined only on a page with nothing on it.
 */
export function deal(
  page: Page,
  shelf: Shelf & { readonly cards: readonly ShelfCard[] },
  as: DeckAs = {},
): Dealt | undefined {
  const shown = as.shown ?? [];
  if (!page.things.length) return undefined;
  const seed = as.seed ?? 'deck';
  const { round, gone } = drawn(shown);
  const last = shown.at(-1);
  const left = order(`${seed}/${round}`).filter((card) => !gone.has(card.id));
  // when nothing of what is left does anything here, the pile is shuffled again
  const again = order(`${seed}/${round + 1}`).filter((card) => card.id !== last);
  for (const card of [...left, ...again]) {
    const dealt = play(page, shelf, card, `${seed}/${shown.length}`, as);
    if (dealt) return dealt;
  }
  return undefined;
}

/** How often the pile went round, and what was drawn from it since: a round ends when a card comes again. */
function drawn(shown: readonly string[]): { round: number; gone: ReadonlySet<string> } {
  let round = 0;
  let gone = new Set<string>();
  for (const id of shown) {
    if (gone.has(id)) {
      round++;
      gone = new Set();
    }
    gone.add(id);
  }
  return { round, gone };
}

/** A shuffled pile where cards that ask lie well apart, and none of them on top. */
function order(seed: string): DeckCard[] {
  const next = coins(seed);
  const pile = shuffled(DECK.filter(isActing) as DeckCard[], next);
  const asking = shuffled(
    DECK.filter((card) => !isActing(card)),
    next,
  );
  const apart = Math.floor(pile.length / asking.length);
  asking.forEach((card, n) => {
    pile.splice(3 + n * (apart + 1), 0, card);
  });
  return pile;
}

const HISTORY = (says: string) => {
  const said = says.replace(/[.?]$/, '');
  return `A card: “${said.length > 68 ? `${said.slice(0, 67).trim()}…` : said}”`;
};

/** One card on this page, by one of its ways. For the deck, and for looking at every card on many pages. */
export function play(
  page: Page,
  shelf: Shelf & { readonly cards: readonly ShelfCard[] },
  card: DeckCard,
  seed: string,
  { files = {}, room = '' }: Pick<DeckAs, 'files' | 'room'> = {},
): Dealt | undefined {
  const { id, says, hint } = card;
  const line = HISTORY(says);
  const also = hint ? { hint } : {};
  const next = coins(`${seed}/${id}`);
  const table = tableOf(page, shelf, { files, room }, next);
  if (!isActing(card)) {
    const { asks } = card;
    const list = table.lists[0]?.thing.id;
    if (asks === 'entry' && !list) return undefined;
    return {
      id,
      says,
      line,
      ops: [],
      asks,
      ...also,
      ...(asks === 'entry' && list ? { on: list } : {}),
    };
  }
  if (card.shelf) {
    for (const { thing } of shuffled(table.lists, next)) {
      const ways = four(page, shelf, thing.id, { seed: `${seed}/${id}`, files });
      const { ops, on } = shuffled(
        ways.filter((one) => one.is),
        next,
      )[0] ?? { ops: [] };
      if (ops.length) return { id, says, line, ops, ...(on ? { on } : {}) };
    }
    return undefined;
  }
  for (const way of shuffled(card.ways, next)) {
    const moves = way(table)?.filter((one): one is SaidMove => one !== undefined);
    if (!moves?.length) continue;
    const answer = together(page, shelf, moves, {
      by: 'code',
      seed: `${seed}/${id}`,
      says: line,
      shapes: shapesOf(files),
    });
    if (!answer.ok || !worth(page, shelf, answer.ops)) continue;
    const on = answer.on ?? secondIf(table);
    return { id, says, line, ops: answer.ops, ...also, ...(on ? { on } : {}) };
  }
  return undefined;
}

/** Under a photo that fills the first screen nothing of a page's light or colours is seen: what follows it shows them. */
const secondIf = ({ parts: [first, second] }: Table): string | undefined =>
  first?.band.way === 'full' ? second?.band.id : undefined;

/** What somebody wrote on a card that asked for it, as one step: a sentence on the page, or one more entry in their list. */
export function answered(
  page: Page,
  shelf: Shelf,
  card: Dealt,
  text: string,
  { room }: Pick<DeckAs, 'room'> = {},
): Answer | undefined {
  const { asks, on, line } = card;
  const list = on && listOf(page.things.find((one) => one.id === on));
  const move: SaidMove | undefined =
    asks === 'words'
      ? { do: 'own', what: 'words', text, where: room ? `last in ${room}` : 'last' }
      : asks === 'entry' && list
        ? { do: 'list', on: list, add: [{ name: text }] }
        : undefined;
  return move && together(page, shelf, [move], { by: 'hand', says: line });
}

/** The list of theirs that a thing shows. */
const listOf = (thing: Thing | undefined): string | undefined =>
  /"lists\/(l_\w+)"/.exec(JSON.stringify(thing?.fill ?? null))?.[1];

function tableOf(
  page: Page,
  shelf: Shelf,
  { files, room }: Required<Pick<DeckAs, 'files' | 'room'>>,
  next: () => number,
): Table {
  const parts = page.bands
    .filter((band) => band.room === room && !band.hidden)
    .map((band) => ({
      band,
      things: page.things.filter((thing) => thing.band === band.id && !thing.hidden),
    }))
    .filter((part) => part.things.length);
  const things = parts.flatMap((part) => part.things);
  const of = (...all: string[]) => things.filter((one) => all.includes(one.is));
  const title = of('own/title')[0];
  const entries = (thing: Thing) => {
    const id = listOf(thing);
    return page.lists.find((one) => one.id === id)?.items.map((one) => one.id) ?? [];
  };
  return {
    page,
    parts,
    ...(title ? { title } : {}),
    pictures: of('own/picture', 'own/cut'),
    words: of('own/words'),
    lists: things.flatMap((thing) => {
      const all = entries(thing);
      return all.length ? [{ thing, entries: all }] : [];
    }),
    photos: photosOf(page, shelf, files),
    files,
    one: (from) => from[Math.floor(next() * from.length)] as (typeof from)[number],
    between: (low, high) => low + next() * (high - low),
  };
}
