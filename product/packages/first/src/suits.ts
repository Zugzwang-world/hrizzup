import type { Answers } from '@hrizzup/page';

/**
 * On whose first page an element belongs. What it can hold is on its card; whether it would be true there is here: a bag tipped out on
 * a bed is one person's, never a firm's, and a notice board that asks for questions is anybody's. Whoever builds a page may take any
 * of them; these are only our manners when we put one there unasked. An element that isn't named here is never put there unasked.
 */
export type Suit = {
  of: readonly Answers['kind'][];
  /**
   * Its own first words say nothing about its owner that they didn't say: it asks, or it is a tool. Only such a one may stand on a page
   * before anything of its owner's is in it.
   */
  open?: true;
  /** It can stand near a loss. */
  still?: true;
  /** It can stand where people come with a worry: a lawyer's, a doctor's. */
  sober?: true;
  /** Only where one of these words is what they are about. */
  about?: RegExp;
};

const one = ['person'] as const;
const some = ['person', 'organisation'] as const;
const all = ['person', 'organisation', 'business'] as const;

const MUSIC =
  /\b(music|songs?|sing(ing|er)?|bands?|dj|records?|vinyl|jazz|opera|guitar|piano|dancing|radios?)\b/i;
const FOOD = /\b(cook(ing)?|food|bak(e|ing|er)|bread|recipes?|rice|dumplings|soup|kitchen)\b/i;
const PLANTS = /\b(plants?|garden(s|ing)?|seeds?|flowers?|allotment|vegetables?)\b/i;
const MOVING =
  /\b(mov(e|ing)|removals?|deliver(y|ies)|furniture|vans?|flea market|house clearance)\b/i;
const CLOTHES = /\b(clothes|sewing|knitting|costumes?|textiles?|fashion|vintage|tailor(ing)?)\b/i;
const HOUSEHOLD =
  /\b(household|family|kitchen|shared? (house|flat)|donations?|supplies|groceries)\b/i;
const PLACES =
  /\b(travel(ling)?|walk(s|ing)?|maps?|streets?|city|town|neighbou?rhood|mountains?|trams?|cycling)\b/i;

export const SUITS: { readonly [key: string]: Suit } = {
  'small/apply-here': { of: all, open: true },
  'small/ask-for-the-drawer': { of: all, open: true, still: true, sober: true },
  'small/ask-me-who': { of: some, open: true },
  'small/back-in-ten-minutes': { of: all, sober: true },
  'small/back-of-the-shirt': { of: some },
  'small/before-i-came': { of: all },
  'small/bell-plate': { of: all, open: true },
  'small/contact-sheet': { of: all, still: true, sober: true },
  'small/corner-samples': { of: all },
  'small/current-conditions': { of: all, open: true },
  'small/dear-manager': { of: all, open: true, sober: true },
  'small/departures': { of: all, open: true },
  'small/egg-by-song': { of: one, open: true, about: MUSIC },
  'small/eleven-left': { of: all },
  'small/everything-on-offer': { of: one },
  'small/fold-it-yourself': { of: all, sober: true },
  'small/for-how-many': { of: some, about: FOOD },
  'small/for-ritual-use': { of: one },
  'small/home-on-the-dial': { of: one, open: true, still: true },
  'small/how-are-we-related': { of: one },
  'small/just-as-scared': { of: one },
  'small/key-in-a-sock': { of: one, open: true },
  'small/key-rack': { of: all, open: true, still: true },
  'small/look-here-first': { of: all },
  'small/napkin-for-the-dj': {
    of: all,
    open: true,
    about: /\b(dj|dancing|part(y|ies)|weddings?|radio)\b/i,
  },
  'small/node-two-is-free': { of: some },
  'small/not-before': { of: one, open: true },
  'small/not-going-anywhere': { of: some, open: true, about: MUSIC },
  'small/not-next-to-uncle': { of: some },
  'small/on-the-spike': { of: some },
  'small/one-of-each': { of: all },
  'small/one-thing-in-the-window': { of: one, open: true, still: true },
  'small/order-by-number': { of: all },
  'small/out-through-the-shop': { of: all },
  'small/page-301': { of: some, open: true },
  'small/page-of-flat-52': { of: one },
  'small/phone-in-a-glass': { of: one, about: MUSIC },
  'small/postcards-from-you': { of: some, still: true },
  'small/press-and-it-lights': { of: all, open: true },
  'small/press-play': { of: all, still: true, sober: true },
  'small/same-tiger': { of: one },
  'small/set-list': { of: some, about: MUSIC },
  'small/staff-on-wires': { of: ['organisation', 'business'], open: true },
  'small/still-dripping': { of: one },
  'small/still-there': { of: all, still: true, sober: true },
  'small/sunday-letter': { of: some, still: true },
  'small/take-one': { of: all, sober: true },
  'small/tear-one-off': { of: all, open: true },
  'small/ten-small-pictures': { of: all },
  'small/the-altos-again': {
    of: ['organisation'],
    open: true,
    about: /\b(choirs?|sing(ing|ers?)?)\b/i,
  },
  'small/the-empty-slots': { of: some },
  'small/the-lift': { of: some, open: true },
  'small/the-map-i-draw': { of: some, about: PLACES },
  'small/the-pile-by-the-bed': {
    of: one,
    about: /\b(books?|reading|writing|poe(ms?|try)|novels?)\b/i,
  },
  'small/the-rail': { of: all, about: CLOTHES },
  'small/the-sampler': { of: some, still: true },
  'small/the-songbook': { of: some, about: /\b(songs|sing(ing|er)?|guitar|campfires?)\b/i },
  'small/the-week-ahead': { of: some, open: true },
  'small/this-weeks-tape': { of: one, about: MUSIC },
  'small/trodden-paths': { of: some, open: true, still: true },
  'small/tune-it-first': { of: some, open: true, about: /\b(guitar|ukulele|songwriting)\b/i },
  'small/twenty-three-kilos': { of: one },
  'small/visiting-hours': { of: one },
  'small/we-never-caught-a-fish': { of: some, open: true },
  'small/what-day-are-you': { of: one },
  'small/what-should-it-say': {
    of: all,
    open: true,
    about: /\b(cakes?|bak(ing|ery)|pastr(y|ies))\b/i,
  },
  'small/what-to-sow-now': { of: some, about: PLANTS },
  'small/what-was-that-song': { of: some, about: MUSIC },
  'small/what-were-out-of': { of: some, about: HOUSEHOLD },
  'small/whats-in-my-bag': { of: one },
  'small/which-box-is-the-kettle-in': { of: one },
  'small/who-is-that': { of: some, still: true },
  'small/whos-awake': { of: one },
  'small/whos-home': { of: some, open: true },
  'small/will-it-fit': { of: all, about: MOVING },
  'small/words-only-we-use': { of: some, open: true, still: true },
};

/** Where people come with a worry, a quarrel or a loss: nobody wants a joke there. */
export const WORRIES =
  /\b(law(yers?)?|solicitors?|legal|wills|notar(y|ies)|court|tax(es)?|accountants?|insurance|patients?|hospitals?|doctors?|dentists?|therap(y|ists?)|counsell(ing|ors?)|hospice|funerals?|debts?|refuge)\b/i;
