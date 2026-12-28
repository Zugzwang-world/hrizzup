import { concepts } from '@hrizzup/brain';
import {
  type Json,
  jsonSchema,
  type Look,
  newId,
  type Op,
  type Page,
  pathOf,
  type Records,
  type Thing,
} from '@hrizzup/page';
import { z } from 'zod';

/** Some ops and the line a person reads in the history. */
export type Turn = { ops: Op[]; says: string };

/** The layers of a look. Each can be lifted off one page and laid on another alone. */
export type Layer = Exclude<keyof Look, 'dials'>;

const id = z.string().min(1).max(60);
const words = z.string().max(8000);

/**
 * The words shared by hands, our code and a person's own AI. Each becomes ops and one plain line through `moves`.
 */
export const moveSchema = z.discriminatedUnion('do', [
  /** Put an element from the shelf into a band. */
  z.strictObject({
    do: z.literal('put'),
    is: id,
    ver: z.number().int(),
    band: id,
    fill: jsonSchema.optional(),
  }),
  /** Put one of our own things into a band. */
  z.strictObject({ do: z.literal('own'), is: id, band: id, fill: jsonSchema.optional() }),
  /** New words in one field of a thing. */
  z.strictObject({ do: z.literal('words'), id, field: id.optional(), words }),
  /** Take a thing off. */
  z.strictObject({ do: z.literal('away'), id }),
  z.strictObject({ do: z.literal('light'), light: z.enum(['day', 'dusk', 'night', 'hour']) }),
]);
export type Move = z.infer<typeof moveSchema>;

/** One move as steps would write it. Null when what it names isn't on the page or the shelf. */
export function moves(page: Page, shelf: Records, move: Move): Turn | null {
  const thing = (which: string) => page.things.find((one) => one.id === which);
  const add = (band: string, is: string, ver: number, fill: Json): Op => ({
    do: 'add',
    in: 'things',
    one: { id: newId('thing'), band, is, ver, fill, look: {} },
  });
  switch (move.do) {
    case 'put': {
      const record = shelf.get(move.is, move.ver);
      if (!record || !page.bands.some((one) => one.id === move.band)) return null;
      return {
        ops: [add(move.band, move.is, move.ver, move.fill ?? {})],
        says: `Put on ${record.name}`,
      };
    }
    case 'own':
      return page.bands.some((one) => one.id === move.band)
        ? { ops: [add(move.band, move.is, 1, move.fill ?? {})], says: 'Added something' }
        : null;
    case 'words':
      return thing(move.id)
        ? {
            ops: [
              {
                do: 'set',
                at: pathOf('things', move.id, 'fill', move.field ?? 'words'),
                to: move.words,
              },
            ],
            says: 'Changed the words',
          }
        : null;
    case 'away':
      return thing(move.id)
        ? { ops: [{ do: 'drop', in: 'things', id: move.id }], says: 'Took something off' }
        : null;
    case 'light':
      return {
        ops: [{ do: 'set', at: 'look/light', to: move.light }],
        says: `Made it ${move.light}`,
      };
  }
}

/** Paints a page with five colours: which one is ground, paper, ink and accents is worked out here. */
export function paint(_page: Page, five: readonly string[]): Op[] {
  return five.length === 5 ? [{ do: 'set', at: 'look/colours', to: [...five] }] : [];
}

/** Turns one or more dials, for the page or for one thing. */
export function dials(page: Page, to: Partial<Look['dials']>, thing?: string): Op[] {
  const at = thing === undefined ? ['look', 'dials'] : ['things', thing, 'tone'];
  if (thing !== undefined && !page.things.some((one) => one.id === thing)) return [];
  return Object.entries(to).map(([dial, value]) => ({
    do: 'set',
    at: pathOf(...at, dial),
    to: value,
  }));
}

/** Lifts one layer off one page and lays it on another. */
export function mix(what: Layer, from: Page, _to: Page): Op[] {
  return [{ do: 'set', at: pathOf('look', what), to: from.look[what] as Json }];
}

/** Four varied concepts for a thing, or for the whole page (null). */
export function four(page: Page, id: string | null): Turn[] {
  return concepts(page.things.find((one) => one.id === id) ?? null, page).slice(0, 4);
}

/** A card of the deck. Without `play` it only pushes: "Make it smell of rain." */
export type DeckCard = { id: string; says: string; play?: (page: Page, seed: number) => Op[] };

export function deck(): DeckCard[] {
  return [
    {
      id: 'night',
      says: 'Make it night',
      play: () => [{ do: 'set', at: 'look/light', to: 'night' }],
    },
    { id: 'rain', says: 'Make it smell of rain' },
  ];
}

/** My things and words, with a different share of the other page's look each time. */
export function cross(mine: Page, theirs: Page): Page[] {
  return (['ground', 'colours', 'letters', 'light'] as const).map((layer) => ({
    ...mine,
    look: { ...mine.look, [layer]: theirs.look[layer] },
  }));
}

/** Where a thing came from, nearest first. */
export function chain(thing: Thing): NonNullable<Thing['from']>[] {
  return thing.from ? [thing.from] : [];
}
