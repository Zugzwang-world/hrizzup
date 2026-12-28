import type { Dials, Move, Op, Page, Thing } from './page.ts';

/** Where the maker left it. A dial counts from here in both directions. */
export const MIDDLE = 50;
export const DIALS = ['night', 'messy', 'loud', 'worn'] as const;
export type DialName = (typeof DIALS)[number];
const SAYS: Readonly<Record<DialName, readonly [down: string, up: string, middle: string]>> = {
  night: ['brighter', 'darker', 'as light as it was made'],
  messy: ['straighter', 'looser', 'as straight as it was made'],
  loud: ['quieter', 'louder', 'as loud as it was made'],
  worn: ['newer', 'more worn', 'as worn as it was made'],
};

/** "darker", "as straight as it was made": what turning a dial from one place to another did. */
export const dialSays = (dial: DialName, was: number, now: number): string => {
  const [down, up, middle] = SAYS[dial];
  return now === MIDDLE ? middle : now < was ? down : up;
};

/** How a thing is held that somebody's hand put there: only these can stand straight or lean. */
const BY_HAND: ReadonlySet<string> = new Set(['tape', 'pin', 'clip']);
/** Whether "straight and loose" does anything to it: it is taped, pinned or clipped, or lies in a loose band. */
export function leans(page: Page, thing: Thing): boolean {
  if (page.bands.find((one) => one.id === thing.band)?.way === 'free') return true;
  if (thing.tie) return BY_HAND.has(thing.tie);
  return BY_HAND.has(page.look.tie) && isPrint(thing.is);
}
/** What the page's own way of holding things holds: pictures. Words stand on the page, unless somebody ties them to it. */
export const isPrint = (is: string): boolean => is === 'own/picture' || is === 'own/pictures';

/** What each of the page's own things has for a dial to turn. An element takes all of them: inside, or on its photograph. */
const TAKES: Readonly<Record<string, readonly DialName[]>> = {
  'own/picture': ['night', 'loud', 'worn'],
  'own/pictures': ['night', 'loud', 'worn'],
  'own/cut': ['night', 'loud', 'worn'],
  'own/player': ['night', 'loud', 'worn'],
  'own/title': ['loud', 'worn'],
};
const ALL: readonly DialName[] = ['night', 'loud', 'worn'];

/** The dials that change something here: nobody is shown one that does nothing. */
export function dialsOf(page: Page, on?: string): DialName[] {
  if (on === undefined) {
    const loose = page.things.some((one) => leans(page, one));
    return DIALS.filter((dial) => dial !== 'messy' || loose);
  }
  const thing = page.things.find((one) => one.id === on);
  if (!thing) return [];
  const takes = TAKES[thing.is] ?? (thing.is.startsWith('own/') ? [] : ALL);
  return DIALS.filter((dial) => (dial === 'messy' ? leans(page, thing) : takes.includes(dial)));
}

/** Turns dials, for the page or for one thing. The numbers are 0 to 100, and 50 is how it was made. */
export function dials(page: Page, to: Partial<Dials>, on?: string): Move {
  const thing = on ? page.things.find((one) => one.id === on) : undefined;
  if (on && !thing) return { ops: [], says: 'Nothing changed' };
  const was: Partial<Dials> = thing ? (thing.tone ?? {}) : (page.look.dials ?? {});
  const now: Partial<Dials> = { ...was };
  const did: string[] = [];
  for (const dial of DIALS) {
    const said = to[dial];
    if (typeof said !== 'number' || !Number.isFinite(said)) continue;
    const n = Math.round(Math.min(100, Math.max(0, said)));
    const old = was[dial] ?? MIDDLE;
    if (n === old) continue;
    now[dial] = n;
    did.push(dialSays(dial, old, n));
  }
  if (!did.length) return { ops: [], says: 'Nothing changed' };
  const says = `Made it ${did[0]}${did.length > 1 ? `, and ${did.length - 1} more` : ''}`;
  if (!thing) {
    const ops: Op[] = DIALS.filter((dial) => now[dial] !== was[dial]).map((dial) => ({
      do: 'set',
      at: `look/dials/${dial}`,
      to: now[dial] as number,
    }));
    return { ops, says };
  }
  // a thing with every dial in the middle has none of its own
  const own = Object.fromEntries(Object.entries(now).filter(([, n]) => n !== MIDDLE));
  const at = `things/${thing.id}/tone`;
  return {
    ops: Object.keys(own).length
      ? [{ do: 'set', at, to: own }]
      : thing.tone
        ? [{ do: 'cut', at }]
        : [],
    says,
  };
}
