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
   * It needs next to nothing: it asks a visitor something, or their name is enough for it (`BARE` in `says.ts`). It has to do
   * something they asked for. An element that would still be empty is never put there: a visitor wouldn't see it at all.
   */
  open?: { of: Kinds; for: readonly Want[] };
  /** Only for somebody who wants one of these from their page. */
  for?: readonly Want[];
  /** It serves a photograph well: whole, and large enough. `wide`: only one that lies, as on a television. */
  photos?: 'whole' | 'wide';
  /** With fewer photographs than this it looks forgotten. */
  least?: number;
  /** Bare names of what somebody loves look meant in it: at most this many, none longer than that. */
  loves?: { most?: number; letters?: number; not?: readonly Want[] };
  /** One of a kind on a page: two that ask the visitor for something, or two counters, are one too many. */
  like?: 'asks' | 'shop';
  /** It carries their name as large as a title, so it opens the page or doesn't stand on it. */
  opens?: true;
  /** It says where they are. */
  place?: true;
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

const PLANTS = /\b(plants?|garden(s|ing)?|seeds?|flowers?|allotment|vegetables?)\b/i;
const MOVING =
  /\b(mov(e|ing)|removals?|deliver(y|ies)|furniture|vans?|flea market|house clearance)\b/i;
const PLACES =
  /\b(travel(ling)?|walk(s|ing)?|maps?|streets?|city|town|neighbou?rhood|mountains?|trams?|cycling)\b/i;
/** What a board, a bell or a card can say of somebody who said no more than what they want from their page. */
const WISHES: readonly Want[] = [
  'sell',
  'meet',
  'work',
  'write',
  'teach',
  'show',
  'tell',
  'news',
  'play',
];
const DRAWN =
  /\b(draw(ing|s)?|tattoos?|illustrat(or|ion|ing)|prints?|printing|stamps?|patterns?)\b/i;

export const SUITS: { readonly [key: string]: Suit } = {
  // the core ones: big pieces for one kind of work or taste, that stand up from what somebody gave on the first day
  'core/lookbook': { of: all, photos: 'whole', least: 3, opens: true, still: true, sober: true },
  'core/shelf': { of: one, loves: { most: 14, letters: 40 }, still: true, sober: true },
  'core/window': {
    of: all,
    photos: 'whole',
    least: 3,
    opens: true,
    // things one can come for: not somebody's holidays, and not a view of the sea
    for: ['sell', 'show', 'news'],
    like: 'shop',
    place: true,
  },
  'core/photostory': { of: all, photos: 'whole', least: 3, opens: true, still: true, sober: true },
  'small/apply-here': {
    of: all,
    open: { of: all, for: ['meet', 'write', 'sell', 'work', 'teach'] },
    like: 'asks',
  },
  'small/ask-for-the-drawer': {
    of: one,
    loves: { most: 8 },
    like: 'asks',
    still: true,
  },
  'small/ask-me-who': {
    of: one,
    // as many as its strip shows, and as long
    loves: { most: 7, letters: 13 },
    like: 'asks',
  },
  'small/bell-plate': {
    of: one,
    open: { of: one, for: WISHES },
    loves: { most: 8 },
    like: 'asks',
  },
  'small/contact-sheet': { of: all, photos: 'whole', still: true, sober: true },
  'small/corner-samples': { of: all, photos: 'whole' },
  'small/current-conditions': {
    of: all,
    open: { of: all, for: WISHES },
    sober: true,
  },
  'small/dear-manager': {
    of: all,
    open: { of: all, for: WISHES },
    loves: {},
    like: 'asks',
    sober: true,
  },
  'small/departures': {
    of: all,
    open: { of: all, for: WISHES },
    loves: {},
  },
  'small/everything-on-offer': { of: one, loves: {} },
  'small/fold-it-yourself': { of: all, loves: {}, across: true, sober: true },
  'small/key-in-a-sock': {
    of: one,
    loves: {},
  },
  'small/key-rack': {
    of: all,
    loves: {},
    still: true,
  },
  'small/not-before': {
    of: one,
    loves: {},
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
    open: { of: some, for: ['meet', 'write', 'teach', 'show', 'tell', 'news', 'play'] },
    // its numbers read like prices beside what somebody sells
    loves: { not: ['work', 'sell'] },
  },
  'small/press-and-it-lights': { of: some, loves: { letters: 30 } },
  'small/press-play': { of: all, photos: 'wide', still: true, sober: true },
  'small/same-tiger': { of: one, photos: 'whole' },
  'small/still-dripping': { of: one, loves: {} },
  'small/still-there': { of: all, photos: 'whole', still: true, sober: true },
  'small/sunday-letter': { of: some, still: true },
  'small/take-one': { of: all, sober: true },
  'small/tear-one-off': {
    of: all,
    like: 'asks',
    sober: true,
  },
  'small/the-empty-slots': { of: some, photos: 'whole', least: 3, loves: {} },
  'small/the-lift': {
    of: some,
    open: { of: some, for: WISHES },
    loves: { most: 12 },
  },
  'small/the-map-i-draw': { of: some, loves: {}, about: PLACES },
  'small/the-pile-by-the-bed': {
    of: one,
    loves: {},
    about: /\b(books?|reading|writing|poe(ms?|try)|novels?)\b/i,
  },
  'small/the-sampler': { of: some, loves: {}, still: true },
  'small/trodden-paths': {
    of: one,
    loves: {},
    still: true,
  },
  'small/twenty-three-kilos': { of: one, loves: {} },
  'small/we-never-caught-a-fish': {
    of: some,
    open: { of: some, for: ['write', 'meet', 'play'] },
    like: 'asks',
  },
  'small/what-to-sow-now': { of: some, photos: 'whole', loves: {}, about: PLANTS },
  'small/whats-in-my-bag': { of: one, loves: {} },
  'small/which-box-is-the-kettle-in': { of: one, loves: {} },
  'small/who-is-that': { of: some, photos: 'whole', still: true },
  'small/whos-home': { of: one, open: { of: one, for: ['news', 'meet', 'play', 'tell', 'write'] } },
  'small/will-it-fit': { of: all, photos: 'whole', loves: {}, about: MOVING },
  'small/words-only-we-use': {
    of: some,
    loves: {},
    still: true,
  },
};

/** What we never put on a page unasked, and why. Any of them is a good choice for somebody who knows what they want in it. */
export const NEVER: { readonly [key: string]: string } = {
  // the big pieces that are nothing without the work itself: a recipe, a song, the drafts of a finished thing
  'core/casestudy': 'waits for the drafts of one work',
  'core/recipe': 'waits for a recipe',
  'core/release': 'waits for a song',
  'core/set': 'waits for the songs and why they are in',
  // it says nothing yet: it needs hours, songs, people, prices or answers nobody gave on the first day
  ...because('waits for what nobody said yet', [
    'back-in-ten-minutes',
    'back-of-the-shirt',
    'egg-by-song',
    'eleven-left',
    'for-how-many',
    'home-on-the-dial',
    'how-are-we-related',
    'just-as-scared',
    'look-here-first',
    'napkin-for-the-dj',
    'node-two-is-free',
    'not-going-anywhere',
    'not-next-to-uncle',
    'order-by-number',
    'phone-in-a-glass',
    'set-list',
    'ten-small-pictures',
    'the-altos-again',
    'the-rail',
    'the-songbook',
    'the-week-ahead',
    'this-weeks-tape',
    'tune-it-first',
    'visiting-hours',
    'what-day-are-you',
    'what-should-it-say',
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
