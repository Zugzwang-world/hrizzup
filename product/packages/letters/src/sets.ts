import { fetchSet } from '#files';

/**
 * The twelve letterings. Each comes from another shop: a painted van, an arcade, a stamp on a crate. Every file is loaded
 * only when a title is made of it.
 */
export type LetterSet = {
  readonly name: string;
  readonly face: string;
  readonly notice: string;
  readonly licence: string;
  /** How high a capital and a small x stand, how wide a gap between words is; 1000 to the em. */
  readonly cap: number;
  readonly low: number;
  readonly space: number;
  /** Air between two lines, as a share of a capital. */
  readonly gap?: number;
  /** [wide, outline] or [wide, the accent's outline, the letter under it, x, y] */
  readonly glyphs: Readonly<Record<string, readonly (string | number)[]>>;
  /** "V-60,W-40,": which followers stand closer */
  readonly kern: Readonly<Record<string, string>>;
};

export type SetName =
  | 'street'
  | 'emblem'
  | 'bubble'
  | 'fat'
  | 'toy'
  | 'pixel'
  | 'poster'
  | 'black'
  | 'stencil'
  | 'brush'
  | 'grand'
  | 'script';

type About = {
  readonly label: string;
  /** What it sounds like, for a person and for their AI. */
  readonly like: string;
  readonly loud: number;
  /** How wide a letter is on average, beside how high a line of them. */
  readonly wide: number;
  /** Extra room between letters, in thousandths. The fat ones want less than their makers gave them for small sizes. */
  readonly track: number;
  readonly gap?: number;
};

export const LETTER_SETS: Readonly<Record<SetName, About>> = {
  street: {
    label: 'Street sign',
    like: 'a name painted on a van',
    loud: 70,
    wide: 0.86,
    track: -8,
  },
  emblem: { label: 'Car badge', like: 'the badge on a bonnet', loud: 65, wide: 1.05, track: -6 },
  bubble: {
    label: 'Bubble',
    like: 'a pencil case, a sticker book',
    loud: 75,
    wide: 0.67,
    track: -4,
  },
  fat: {
    label: 'Wrestling',
    like: 'a poster for a fight on Friday',
    loud: 90,
    wide: 0.81,
    track: -14,
  },
  toy: { label: 'Cereal box', like: 'a box of cereal', loud: 80, wide: 0.77, track: -8 },
  pixel: { label: 'Arcade', like: 'a game in 1983', loud: 60, wide: 1.03, track: 0, gap: 0.3 },
  poster: { label: 'Poster', like: 'a tall headline on a playbill', loud: 60, wide: 0.4, track: 2 },
  black: { label: 'Tavern', like: 'an inn, a record sleeve', loud: 70, wide: 0.49, track: 0 },
  stencil: { label: 'Crate', like: 'sprayed on a wooden crate', loud: 60, wide: 0.7, track: 4 },
  brush: { label: 'Brush', like: 'two seconds with a wet brush', loud: 75, wide: 0.55, track: -6 },
  grand: { label: 'Cinema', like: 'the front of an old cinema', loud: 45, wide: 0.84, track: -4 },
  script: { label: 'Milk bar', like: 'chrome writing on a fridge', loud: 50, wide: 0.46, track: 0 },
};

export const SET_NAMES = Object.keys(LETTER_SETS) as SetName[];

export function isSet(name: string): name is SetName {
  return Object.hasOwn(LETTER_SETS, name);
}

const loading = new Map<SetName, PromiseLike<LetterSet | null>>();
const AGAIN = 8000;

/**
 * The same promise for the same set every time, so React's `use` can wait for it; an unknown name gives the first set.
 * On the server every set is already there and `use` never waits, so a title is in the page's first HTML. Null when it can't
 * be fetched: the title stands in ordinary type, and the next one some seconds later asks again.
 */
export function loadSet(name: string): PromiseLike<LetterSet | null> {
  const set = isSet(name) ? name : 'street';
  let one = loading.get(set);
  if (!one) {
    one = fetchSet(set);
    one.then((got) => {
      if (!got) setTimeout(() => loading.delete(set), AGAIN);
    });
    loading.set(set, one);
  }
  return one;
}
