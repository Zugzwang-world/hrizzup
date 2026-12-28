import type { Card, RecordLike } from '@hrizzup/brain';
import { type ElementRecord, embedAt, type Card as OnTheShelf } from '@hrizzup/shelf';

/**
 * Everything on the shelves has this one shape: an element, a core element, somebody's look or remix, a whole page, and what the
 * hunt brings home (a poster, a sound, a clipping). A new sort of thing is a new word here and a line in `content/words/market.ts`.
 */
export const KINDS = ['element', 'core', 'remix', 'look', 'page', 'find'] as const;
export type WareKind = (typeof KINDS)[number];

/** Something another thing was made from, or somebody who made it. */
export type Way = {
  name: string;
  href?: string;
  by?: string;
  /** The five colours of a page, where it is a look. */
  colours?: readonly string[];
  /** Nobody real made it. */
  example?: boolean;
};

export type Ware = {
  kind: WareKind;
  /** Its address is `/market/<kind>/<slug>`. */
  slug: string;
  name: string;
  says: string;
  /** What the page's owner gets out of it. */
  does?: string;
  /** What it is, in the brain's words. */
  card: { [part in keyof Pick<Card, 'job' | 'mood' | 'colours' | 'goes'>]: readonly string[] } & {
    kind: string;
  };
  /** Photographs of it: as it stands on a phone and on a laptop, and the second one again, small. */
  still: { narrow?: string; wide?: string; small?: string };
  /** Width divided by height of each. */
  shape: { narrow: number; wide: number };
  /** One object, not a scene: it stands well small. */
  object?: true;
  /** Which element stands behind it, for a frame or a page. */
  is?: { key: string; version: number };
};

export const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** An element as it stands on these shelves. Without a photograph it doesn't: nobody picks something they can't see. */
export function wareOf(card: OnTheShelf): Ware | null {
  const { key, version, name, says, does, size } = card;
  const stills = Object.entries(card.still ?? {}).map(([shape, file]) => [
    shape,
    embedAt(key, version, file),
  ]);
  const still: Ware['still'] = Object.fromEntries(stills);
  if (card.waits || !(still.narrow || still.wide)) return null;
  return {
    kind: key.startsWith('core/') ? 'core' : 'element',
    slug: key.slice(key.indexOf('/') + 1),
    name,
    says,
    ...(does ? { does: sentence(does) } : {}),
    card: {
      job: card.job ?? [],
      mood: card.mood ?? [],
      colours: card.colour ?? [],
      goes: card.goes ?? [],
      kind: card.kind ?? '',
    },
    still,
    shape: { narrow: size?.narrow ?? 0.63, wide: size?.wide ?? 1.6 },
    ...(card.clear ? { object: true as const } : {}),
    is: { key, version },
  };
}

/** The same element as the brain reads it. */
export const forTheBrain = ({ size: _, ...card }: OnTheShelf): RecordLike => card;

/** One of them, with everything its own page says. */
export type WholeWare = Ware & {
  /** What it needs to run. */
  record: ElementRecord;
  ideas: readonly string[];
  /** The way back to where it began, the nearest first. */
  from: readonly Way[];
  /** What others made out of this one. */
  became: readonly Way[];
  /** Core elements: only the look is the person's to change. */
  onlyLook?: true;
};

export const hrefOf = ({ kind, slug }: Pick<Ware, 'kind' | 'slug'>) => `/market/${kind}/${slug}`;

/** What somebody looks for: at most one word of each list. */
export const PARTS = ['job', 'goes', 'mood', 'colour'] as const;
export type Part = (typeof PARTS)[number];
export type Wish = Partial<Record<Part, string>>;

const wordsOf = ({ card }: Ware, part: Part): readonly string[] =>
  part === 'colour' ? card.colours : card[part];

const said = (wish: Wish) => PARTS.filter((part) => wish[part]);

/** How many of the wishes it meets. */
const met = (ware: Ware, wish: Wish) =>
  said(wish).filter((part) => wordsOf(ware, part).includes(wish[part] as string)).length;

export const isWish = (wish: Wish) => said(wish).length > 0;

export const matching = (wares: readonly Ware[], wish: Wish): Ware[] =>
  wares.filter((ware) => met(ware, wish) === said(wish).length);

/** Nothing meets all of it: what comes nearest, leaving out one wish. Nothing at all with a single wish. */
export function nearly(wares: readonly Ware[], wish: Wish, most = 6): Ware[] {
  const all = said(wish).length;
  return all < 2 ? [] : wares.filter((ware) => met(ware, wish) === all - 1).slice(0, most);
}

/** The words of a list that something on the shelves has, in the list's own order: nobody can choose an empty shelf. */
export function wordsThere(wares: readonly Ware[], part: Part, list: readonly string[]): string[] {
  const there = new Set(wares.flatMap((ware) => wordsOf(ware, part)));
  return list.filter((word) => there.has(word));
}

export type Laid = { ware: Ware; shape: 'narrow' | 'wide' };

/**
 * Which of its two photographs each thing shows on a wall. A wide one, then two tall ones, and so on: on a phone the tall ones
 * share a row, on a laptop every row is mixed. An object always shows its tall one.
 */
export function lay(wares: readonly Ware[]): Laid[] {
  let tall = 0;
  return wares.map((ware, at) => {
    const second = tall % 2 === 1;
    const wide =
      !second &&
      !ware.object &&
      Boolean(ware.still.wide) &&
      (tall !== 0 || at === 0 || !ware.still.narrow || at === wares.length - 1);
    if (!wide && ware.still.narrow) {
      tall += 1;
      return { ware, shape: 'narrow' };
    }
    tall = 0;
    return { ware, shape: 'wide' };
  });
}
