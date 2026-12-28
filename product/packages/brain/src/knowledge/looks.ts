/**
 * The names the page's look is said with, as far as an idea may use them: grounds, ways of lettering,
 * handwriting. They are the remix package's own; its test holds both lists together.
 */
export const FLOORS: Readonly<Record<string, 'paper' | 'cloth' | 'wood' | 'wall'>> = {
  fine: 'paper',
  speckled: 'paper',
  laid: 'paper',
  creased: 'paper',
  crumpled: 'paper',
  card: 'paper',
  linen: 'cloth',
  sack: 'cloth',
  gingham: 'cloth',
  damask: 'cloth',
  tweed: 'cloth',
  leather: 'cloth',
  boards: 'wood',
  oak: 'wood',
  shed: 'wood',
  plaster: 'wall',
  brick: 'wall',
  cracked: 'wall',
  concrete: 'wall',
};

export const LETTER_WAYS = [
  'plain',
  'print',
  'paint',
  'chrome',
  'glitter',
  'bulbs',
  'cut',
  'sticker',
  'pixels',
] as const;

export const TEXTS = ['grotesk', 'serif', 'slab', 'mono', 'round', 'narrow', 'typewriter', 'news'];

export const HANDS = ['annie', 'cedar', 'dawning', 'nextdoor', 'zeyada', 'again'];

export const TIES = ['bare', 'tape', 'pin', 'frame', 'clip', 'stitch'];

/** What a thing can do when somebody touches it. At most two are awake on a page. */
export const POWERS = ['fall', 'lamp', 'wipe', 'scratch', 'smoke', 'swing', 'ring'];
