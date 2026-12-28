import { same } from '@hrizzup/page';
import type {
  Five,
  Ground,
  GroundSort,
  Json,
  Light,
  Look,
  Move,
  Op,
  Page,
  TextFace,
  Tie,
} from './page.ts';

type Named = {
  readonly label: string;
  /** What it looks like, for a person and for their AI. */
  readonly like: string;
};

/**
 * Papers, cloths, woods and walls: photographs of real ones, taken from straight above. They hold only the relief, so each
 * takes any colour of a page. Their average is that colour; `dress` asks for more contrast on them than on a plain ground.
 */
export const GROUNDS = {
  fine: { sort: 'paper', label: 'Writing paper', like: 'smooth paper with a little tooth' },
  speckled: { sort: 'paper', label: 'Recycled paper', like: 'paper with specks in it' },
  laid: { sort: 'paper', label: 'Letter paper', like: 'old letter paper with fine lines' },
  creased: { sort: 'paper', label: 'Folded paper', like: 'a letter that was in a pocket' },
  crumpled: { sort: 'paper', label: 'Crumpled paper', like: 'thrown away and taken out again' },
  card: { sort: 'paper', label: 'Cardboard', like: 'the side of a box' },
  linen: { sort: 'cloth', label: 'Linen', like: 'a tablecloth' },
  sack: { sort: 'cloth', label: 'Sacking', like: 'a sack of potatoes' },
  gingham: { sort: 'cloth', label: 'Checked cloth', like: 'a picnic, a café table' },
  damask: { sort: 'cloth', label: 'Damask', like: 'the good tablecloth' },
  tweed: { sort: 'cloth', label: 'Tweed', like: 'a winter coat' },
  leather: { sort: 'cloth', label: 'Leather', like: 'an old bag' },
  boards: { sort: 'wood', label: 'Floorboards', like: 'a floor people have walked on' },
  oak: { sort: 'wood', label: 'Oak', like: 'a table top' },
  shed: { sort: 'wood', label: 'Shed wall', like: 'boards that have been rained on' },
  plaster: { sort: 'wall', label: 'Plaster', like: 'a painted wall at home' },
  brick: { sort: 'wall', label: 'Brick', like: 'the wall of the yard' },
  cracked: { sort: 'wall', label: 'Cracked paint', like: 'paint that has seen thirty summers' },
  concrete: { sort: 'wall', label: 'Concrete', like: 'an underpass, a gallery' },
} as const satisfies Record<string, Named & { sort: GroundSort }>;
export type GroundName = keyof typeof GROUNDS;
export const GROUND_NAMES = Object.keys(GROUNDS) as GroundName[];
export const isGround = (name: string | undefined): name is GroundName =>
  name !== undefined && Object.hasOwn(GROUNDS, name);

export const TEXT_FACES: Readonly<Record<TextFace, Named>> = {
  grotesk: { label: 'Plain', like: 'a clear sign, a newspaper headline' },
  serif: { label: 'Book', like: 'a novel' },
  slab: { label: 'Sturdy', like: 'a label on a tool box' },
  mono: { label: 'Even', like: 'a ticket machine, a workshop list' },
  round: { label: 'Round', like: 'a children’s book, a toy box' },
  narrow: { label: 'Narrow', like: 'a poster with a lot to say' },
  typewriter: { label: 'Typewriter', like: 'a letter typed at a kitchen table' },
  news: { label: 'Newspaper', like: 'an old paper, a printed menu' },
};

/** Six people's handwriting. */
export const HANDS = {
  annie: { label: 'Annie', like: 'clear and upright, writes on labels all day' },
  cedar: { label: 'Cedar', like: 'joined up with care, for the children' },
  dawning: { label: 'Dawn', like: 'loops, learned at school long ago' },
  nextdoor: { label: 'Next door', like: 'round and tidy, a child or nearly' },
  zeyada: { label: 'Zeyada', like: 'quick, a list on the back of something' },
  again: { label: 'Again', like: 'a tired student taking notes' },
} as const satisfies Record<string, Named>;
export type HandName = keyof typeof HANDS;
export const isHand = (name: string): name is HandName => Object.hasOwn(HANDS, name);

export const TIES: Readonly<Record<Tie, Named>> = {
  bare: { label: 'Nothing', like: 'it just lies there' },
  tape: { label: 'Tape', like: 'stuck on with a strip of tape' },
  pin: { label: 'Pin', like: 'one pin at the top' },
  frame: { label: 'Frame', like: 'a white edge like a photo print' },
  clip: { label: 'Clip', like: 'held by a paper clip' },
  stitch: { label: 'Stitches', like: 'sewn on' },
};

export const LIGHTS: Readonly<Record<Light, Named>> = {
  day: { label: 'Day', like: 'as light as outside' },
  dusk: { label: 'Dusk', like: 'the lamps have just come on' },
  night: { label: 'Night', like: 'only lamps' },
  hour: { label: 'Your hour', like: 'bright by day and dark at night, where you are' },
};

/** What a look comes apart into. Each can be lifted off one page and laid on another alone. */
export const LAYERS = {
  ground: 'Its ground',
  colours: 'Its colours',
  light: 'Its light',
  letters: 'Its letters',
  hand: 'Its handwriting',
  text: 'Its type',
  tie: 'How things are held',
} as const;
export type Layer = keyof typeof LAYERS;
export const LAYER_NAMES = Object.keys(LAYERS) as Layer[];

const SAID: Record<Layer, string> = {
  ground: 'Laid another ground under the page',
  colours: 'Painted the page in other colours',
  light: 'Changed the light',
  letters: 'Changed how titles are made',
  hand: 'Changed the handwriting',
  text: 'Changed the type',
  tie: 'Changed what holds things',
};

/** A title that had a colour of its own takes the page's again, or it would stand there in yesterday's. */
export function ownInk(look: Pick<Look, 'letters'>): Op[] {
  const { ink, shade } = look.letters;
  return [
    ...(ink ? [{ do: 'cut', at: 'look/letters/ink' } as const] : []),
    ...(shade ? [{ do: 'cut', at: 'look/letters/shade' } as const] : []),
  ];
}

/** One layer of a look, by itself. */
export function lift(look: Look, layer: Layer): Pick<Look, Layer>[Layer] {
  return look[layer];
}

/**
 * Lays one layer of somebody's look on this page, and nothing else of it. Their own photographs stay with them: a ground
 * that is a photo comes over as its colours.
 */
export function lay(page: Pick<Page, 'look'>, layer: Layer, from: Look, says?: string): Move {
  if (layer === 'ground' && (from.ground.sort === 'photo' || from.ground.file)) {
    return lay(page, 'colours', from, says);
  }
  const to = from[layer];
  if (same(to, page.look[layer])) return { ops: [], says: says ?? SAID[layer] };
  const ops: Op[] = [{ do: 'set', at: `look/${layer}`, to: structuredClone(to) as Json }];
  if (layer === 'colours') ops.push(...ownInk(page.look));
  return { ops, says: says ?? SAID[layer] };
}

export const fiveOf = (look: Pick<Look, 'colours'>): Five => look.colours;
