import type { Answers } from '@hrizzup/page';
import type { Want } from './stuff.ts';

/**
 * On whose first page an element belongs. What it can hold is on its card; whether it would be true there is here: a bag tipped out on
 * a bed is one person's, never a firm's, and a notice with strips to tear off is anybody's. Whoever builds a page may take any of
 * them; these are only our manners when we put one there unasked. An element that isn't named here is never put there unasked.
 */
export type Suit = {
  of: Kinds;
  /** A club or a firm gets it only where one of these words is what they are about. */
  groups?: RegExp;
  /**
   * It may stand on a page before anything of its owner's is in it: its own first words say nothing about them that they didn't say.
   * And it has to do something they asked for: somebody who wants customers gets a notice to tear off, not a box of presents.
   */
  open?: { of: Kinds; for: readonly Want[] };
  /** It serves a photograph well: whole, and large enough. `wide`: only one that lies, as on a television. */
  photos?: 'whole' | 'wide';
  /** With fewer photographs than this it looks forgotten. */
  least?: number;
  /** Bare names of what somebody loves look meant in it: at most this many, none longer than that. */
  loves?: { most?: number; letters?: number; not?: readonly Want[] };
  /** One of a kind on a page: two that ask the visitor for something, or two counters, are one too many. */
  like?: 'asks' | 'shop';
  /** What stands in it is too fine to read beside something else. */
  across?: true;
  /** It can stand near a loss. */
  still?: true;
  /** It can stand where people come with a worry: a lawyer's, a doctor's. */
  sober?: true;
  /** Only where one of these words is what they are about. */
  about?: RegExp;
};
type Kinds = readonly Answers['kind'][];

const one = ['person'] as const;
const some = ['person', 'organisation'] as const;
const all = ['person', 'organisation', 'business'] as const;

const MUSIC =
  /\b(music|songs?|sing(ing|er)?|bands?|dj|records?|vinyl|jazz|opera|guitar|piano|dancing|radios?)\b/i;
const PLANTS = /\b(plants?|garden(s|ing)?|seeds?|flowers?|allotment|vegetables?)\b/i;
const MOVING =
  /\b(mov(e|ing)|removals?|deliver(y|ies)|furniture|vans?|flea market|house clearance)\b/i;
const PLACES =
  /\b(travel(ling)?|walk(s|ing)?|maps?|streets?|city|town|neighbou?rhood|mountains?|trams?|cycling)\b/i;
const OUTDOORS =
  /\b(garden(s|ing)?|plants?|allotment|farms?|walk(s|ing)?|hik(es|ing)|birds?|woods?|forests?|trees?|parks?|scouts?|camp(ing|site)?|nature|rivers?|dogs?|animals?)\b/i;
const DRAWN =
  /\b(draw(ing|s)?|tattoos?|illustrat(or|ion|ing)|prints?|printing|stamps?|patterns?)\b/i;

export const SUITS: { readonly [key: string]: Suit } = {
  'small/apply-here': {
    of: all,
    open: { of: all, for: ['meet', 'write', 'sell'] },
    like: 'asks',
  },
  'small/ask-for-the-drawer': {
    of: one,
    open: { of: one, for: ['meet', 'write', 'teach', 'play', 'tell'] },
    loves: { most: 8 },
    like: 'asks',
    still: true,
  },
  'small/ask-me-who': {
    of: one,
    open: { of: one, for: ['meet', 'write', 'teach', 'play'] },
    // as many as its strip shows, and as long
    loves: { most: 7, letters: 13 },
    like: 'asks',
  },
  'small/bell-plate': {
    of: one,
    open: { of: one, for: ['meet', 'write', 'links'] },
    loves: { most: 8 },
    like: 'asks',
  },
  'small/contact-sheet': { of: all, photos: 'whole', still: true, sober: true },
  'small/corner-samples': { of: all, photos: 'whole' },
  'small/current-conditions': {
    of: all,
    groups: OUTDOORS,
    open: { of: all, for: ['meet', 'write', 'tell', 'news', 'play'] },
  },
  'small/dear-manager': {
    of: all,
    open: { of: all, for: ['write', 'teach', 'meet', 'news', 'work', 'sell'] },
    like: 'asks',
    sober: true,
  },
  'small/departures': {
    of: all,
    open: { of: all, for: ['news', 'links', 'tell', 'play', 'meet'] },
    loves: {},
  },
  'small/egg-by-song': {
    of: one,
    open: { of: one, for: ['play', 'tell', 'meet', 'links', 'show'] },
    about: MUSIC,
  },
  'small/everything-on-offer': { of: one, loves: {} },
  'small/fold-it-yourself': { of: all, loves: {}, across: true, sober: true },
  'small/home-on-the-dial': {
    of: one,
    open: { of: one, for: ['play', 'tell', 'meet'] },
    still: true,
  },
  'small/key-in-a-sock': {
    of: one,
    open: { of: one, for: ['meet', 'write', 'play', 'links', 'feast'] },
    loves: {},
  },
  'small/key-rack': {
    of: all,
    open: { of: one, for: ['links', 'tell', 'play', 'show'] },
    loves: {},
    still: true,
  },
  'small/look-here-first': { of: all, loves: {} },
  'small/napkin-for-the-dj': {
    of: all,
    open: { of: all, for: ['sell', 'play', 'meet', 'feast', 'news', 'links'] },
    about: /\b(dj|dancing|part(y|ies)|weddings?|radio)\b/i,
  },
  'small/not-before': {
    of: one,
    open: { of: one, for: ['feast', 'thank', 'meet', 'tell', 'play'] },
    loves: {},
  },
  'small/not-going-anywhere': {
    of: some,
    open: { of: some, for: ['play', 'tell', 'meet', 'links', 'news'] },
    about: MUSIC,
  },
  'small/on-the-spike': { of: some },
  'small/one-of-each': { of: all, photos: 'whole', about: DRAWN },
  'small/one-thing-in-the-window': {
    of: one,
    loves: { not: ['work', 'sell'] },
    like: 'shop',
    still: true,
  },
  'small/page-301': {
    of: some,
    open: { of: one, for: ['news', 'links', 'play', 'tell', 'meet'] },
    // its numbers read like prices beside what somebody sells
    loves: { not: ['work', 'sell'] },
  },
  'small/press-and-it-lights': {
    of: some,
    open: { of: some, for: ['links', 'play', 'show', 'news', 'tell'] },
  },
  'small/press-play': { of: all, photos: 'wide', still: true, sober: true },
  'small/same-tiger': { of: one, photos: 'whole' },
  'small/still-dripping': { of: one, loves: {} },
  'small/still-there': { of: all, photos: 'whole', still: true, sober: true },
  'small/sunday-letter': { of: some, still: true },
  'small/take-one': { of: all, sober: true },
  'small/tear-one-off': {
    of: all,
    open: { of: all, for: ['write', 'sell', 'meet', 'work', 'teach', 'show'] },
    like: 'asks',
    sober: true,
  },
  'small/the-altos-again': {
    of: ['organisation'],
    open: { of: ['organisation'], for: ['meet', 'news', 'play', 'tell'] },
    about: /\b(choirs?|sing(ing|ers?)?)\b/i,
  },
  'small/the-empty-slots': { of: some, photos: 'whole', least: 3, loves: {} },
  'small/the-lift': {
    of: some,
    open: { of: one, for: ['links', 'play', 'show', 'tell'] },
    loves: { most: 12 },
  },
  'small/the-map-i-draw': { of: some, loves: {}, about: PLACES },
  'small/the-pile-by-the-bed': {
    of: one,
    loves: {},
    about: /\b(books?|reading|writing|poe(ms?|try)|novels?)\b/i,
  },
  'small/the-sampler': { of: some, loves: {}, still: true },
  'small/the-week-ahead': { of: one, open: { of: one, for: ['news', 'meet', 'play'] } },
  'small/trodden-paths': {
    of: one,
    open: { of: one, for: ['links', 'tell', 'play', 'show'] },
    loves: {},
    still: true,
  },
  'small/tune-it-first': {
    of: some,
    open: { of: some, for: ['play', 'show', 'tell', 'teach', 'meet'] },
    about: /\b(guitar|ukulele|songwriting)\b/i,
  },
  'small/twenty-three-kilos': { of: one, loves: {} },
  'small/we-never-caught-a-fish': {
    of: some,
    open: { of: some, for: ['write', 'meet', 'play'] },
    like: 'asks',
  },
  'small/what-should-it-say': {
    of: all,
    open: { of: all, for: ['sell', 'feast', 'play', 'show', 'write'] },
    about: /\b(cakes?|bak(ing|ery)|pastr(y|ies))\b/i,
  },
  'small/what-to-sow-now': { of: some, photos: 'whole', loves: {}, about: PLANTS },
  'small/whats-in-my-bag': { of: one, loves: {} },
  'small/which-box-is-the-kettle-in': { of: one, loves: {} },
  'small/who-is-that': { of: some, photos: 'whole', still: true },
  'small/whos-home': { of: one, open: { of: one, for: ['news', 'meet', 'play'] } },
  'small/will-it-fit': { of: all, photos: 'whole', loves: {}, about: MOVING },
  'small/words-only-we-use': {
    of: some,
    open: { of: some, for: ['tell', 'teach', 'meet', 'play', 'show'] },
    loves: {},
    still: true,
  },
};

/** What we never put on a page unasked, and why. Any of them is a good choice for somebody who knows what they want in it. */
export const NEVER: { readonly [key: string]: string } = {
  // it says nothing yet: it needs hours, songs, people, prices or answers nobody gave on the first day
  ...because('waits for what nobody said yet', [
    'back-in-ten-minutes',
    'back-of-the-shirt',
    'eleven-left',
    'for-how-many',
    'how-are-we-related',
    'just-as-scared',
    'node-two-is-free',
    'not-next-to-uncle',
    'order-by-number',
    'phone-in-a-glass',
    'set-list',
    'ten-small-pictures',
    'the-rail',
    'the-songbook',
    'this-weeks-tape',
    'visiting-hours',
    'what-day-are-you',
    'what-was-that-song',
    'what-were-out-of',
    'whos-awake',
  ]),
  ...because('hides, cuts or shrinks the photographs it is given', [
    'before-i-came',
    'for-ritual-use',
    'out-through-the-shop',
    'page-of-flat-52',
    'postcards-from-you',
  ]),
  ...because('makes a person of whatever name it gets', ['staff-on-wires']),
};
function because(why: string, names: readonly string[]) {
  return Object.fromEntries(names.map((name) => [`small/${name}`, why]));
}

/** Where people come with a worry, a quarrel or a loss: nobody wants a joke there. */
export const WORRIES =
  /\b(law(yers?)?|solicitors?|legal|wills|notar(y|ies)|court|tax(es)?|accountants?|insurance|patients?|hospitals?|doctors?|dentists?|therap(y|ists?)|counsell(ing|ors?)|hospice|funerals?|debts?|refuge)\b/i;
