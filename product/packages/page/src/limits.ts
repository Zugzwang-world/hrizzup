/** Every number a page is held to, in one place. */
export const LIMITS = {
  /** Letters. */
  name: 80,
  line: 200,
  says: 80,
  title: 120,
  /** One answer in somebody's own words: what they love, what their page is for. Room for a sentence. */
  said: 120,
  /** How many. */
  for: 3,
  loves: 12,
  links: 20,
  lists: 12,
  items: 60,
  rooms: 8,
  bands: 40,
  things: 120,
  privateLinks: 50,
  /** Bytes, as JSON. */
  pageBytes: 256 * 1024,
  stepBytes: 64 * 1024,
  docBytes: 256 * 1024,
  stepOps: 200,
  /** Steps kept; older ones are folded into the first. */
  steps: 2000,
  /** The first screen of a published page, everything together. */
  firstScreenBytes: 420 * 1024,
  /** The least size of our own words, in px. */
  wordsPhone: 13,
  wordsLaptop: 14,
  /** WCAG's least contrast for words. */
  contrast: 4.5,
  /** How much of our own words may lie under another thing. */
  covered: 1 / 8,
} as const;

/** The sheet of a 'free' band, in its own units, and the window width from which the wide one is used. */
export const SHEET = { phone: 390, wide: 1280, wideFrom: 900 } as const;

/** Our own things, drawn by the page itself. Anything else is an element from the shelf. */
export const OWN = [
  'own/title',
  'own/words',
  'own/picture',
  'own/pictures',
  'own/cut',
  'own/ink',
  'own/link',
  'own/links',
  'own/list',
  'own/player',
  'own/sound',
  'own/facts',
  'own/day',
  'own/met',
] as const;
export type Own = (typeof OWN)[number];

export const isOwn = (is: string): boolean => is.startsWith('own/');
/** A core element: only its look may change, and its working part never. */
export const isCore = (is: string): boolean => is.startsWith('core/');
