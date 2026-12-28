import { chance, nameOf } from '@hrizzup/letters';
import { between, colourIn, contrast, hex, lch, least, readable, wordsOn } from './colour.ts';
import type { Dials, Five, GroundSort, Look } from './page.ts';

// Every page that is shown needs what is in here, so what only changes one stands elsewhere (`dials.ts`, `look.ts`).

/** Where the maker left it. A dial counts from here in both directions. */
export const MIDDLE = 50;
/** What the page's own way of holding things holds: pictures. Words stand on the page, unless somebody ties them to it. */
export const isPrint = (is: string): boolean => is === 'own/picture' || is === 'own/pictures';

/** What the clock says at the page's owner's, in hours: 21.5 is half past nine in the evening. */
export type Hour = number;

/** A look as it is drawn: the maker's own, with the dials turned and the hour of the day in it. Nothing here is kept. */
export type Dressed = {
  readonly ground: string;
  readonly paper: string;
  readonly ink: string;
  readonly accent: string;
  readonly second: string;
  /** Second words, a hairline, and the two accents as words: these can be read on ground and paper. */
  readonly soft: string;
  readonly line: string;
  readonly accentWords: string;
  readonly secondWords: string;
  /** Words lying on an accent. */
  readonly onAccent: string;
  readonly onSecond: string;
  readonly light: 'day' | 'dusk' | 'night';
  /** 0 lamps out, 1 all burning. */
  readonly lit: number;
  /** How far each dial is from where the maker left it, -1 to 1. */
  readonly night: number;
  readonly messy: number;
  readonly loud: number;
  readonly worn: number;
  /** Titles grow or shrink by this, their weight in ordinary type. */
  readonly jump: number;
  readonly weight: number;
  /** 0 new, 1 nearly gone: for overlays, letters and prints. */
  readonly wear: number;
};

/** What stands in for a colour that isn't one. */
const PLAIN: Five = ['#f4efe3', '#ffffff', '#23201c', '#c8402a', '#2b5d8a'];
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const ROUGH: ReadonlySet<GroundSort> = new Set(['paper', 'cloth', 'wood', 'wall', 'photo']);

/** The page's dials with a thing's own on top: both count from the middle. */
export function turned(dials: Partial<Dials> | undefined, tone?: Partial<Dials>): Dials {
  const one = (name: keyof Dials) =>
    clamp(((dials?.[name] ?? MIDDLE) + (tone?.[name] ?? MIDDLE) - 2 * MIDDLE) / MIDDLE, -1, 1);
  return { night: one('night'), messy: one('messy'), loud: one('loud'), worn: one('worn') };
}

export const lightAt = (hour: Hour): 'day' | 'dusk' | 'night' =>
  hour >= 7 && hour < 17.5
    ? 'day'
    : (hour >= 17.5 && hour < 20) || (hour >= 5.5 && hour < 7)
      ? 'dusk'
      : 'night';

type Sides = { ground: string; paper: string };

/** Night darkens and cools ground and paper, day does the opposite. The way there goes through blue dusk, never through mud. */
function inLight({ ground, paper }: Sides, t: number): Sides {
  if (!t) return { ground, paper };
  const at = ease(clamp((Math.abs(t) - 0.08) / 0.62, 0, 1)) * 0.86 + Math.abs(t) * 0.14;
  const dusk = Math.sin(Math.PI * at);
  const one = (colour: string, lift: number) => {
    const { l, c, h } = lch(colour);
    if (t > 0) {
      const dark = Math.min(l > 0.5 ? 0.2 : l * 0.62, 0.24) + lift;
      const deep = { l: mix(l, dark, at), c: mix(c, Math.min(c, 0.05) * 0.8 + 0.012, at) };
      const own = hex({ ...deep, h: c < 0.006 ? 265 : h });
      return l > 0.5 ? between(own, hex({ l: deep.l, c: 0.06, h: 272 }), dusk * 0.6) : own;
    }
    if (l > 0.5) return hex({ l: mix(l, Math.min(0.985, l + 0.03), at), c: c * (1 + 0.1 * at), h });
    return hex({ l: mix(l, 0.92 + lift, at), c: mix(c, Math.min(c, 0.07), at), h });
  };
  return { ground: one(ground, 0), paper: one(paper, t > 0 ? 0.055 : 0.045) };
}

/** How much larger than usual its titles are, for how loud it is, -1 to 1. */
export function jumpOf({ loud }: Pick<Dials, 'loud'>): number {
  return 1 + (loud > 0 ? 0.45 : 0.28) * loud;
}

/** How far the light goes down at that time of day, of what the dial can do. */
const CLOCK = { day: 0, dusk: 0.42, night: 0.9 } as const;
const isLight = (look: Look): boolean => lch(colourIn(look.colours[0]) ?? PLAIN[0]).l > 0.5;

/**
 * Where the dial for light belongs when somebody says what time it is on their page, so that it is seen on every ground, also on one
 * without a sky. The middle is as it was made: a page that was made dark is at its night already, and there it is day that turns it.
 */
export function nightOf(look: Look, to: Look['light']): number {
  if (to === 'hour') return 50;
  if (isLight(look)) return Math.round(50 + 50 * CLOCK[to]);
  return to === 'day' ? 10 : 50;
}

/**
 * Where that dial goes when the light changes: as far as the light itself goes, from wherever it stands. Whoever had made their page
 * a little darker finds it a little darker still, and there and back again is where they were.
 */
export function turnedBy(look: Look, to: Look['light']): number {
  const { night } = look.dials;
  if (night === 50) return nightOf(look, to);
  return Math.min(100, Math.max(0, night + nightOf(look, to) - nightOf(look, look.light)));
}

export function dress(look: Look, as: { tone?: Partial<Dials>; hour?: Hour } = {}): Dressed {
  const [ground0, paper0, ink0, accent0, second0] = look.colours.map(
    (one, at) => colourIn(one) ?? PLAIN[at],
  ) as [string, string, string, string, string];
  const dial = turned(look.dials, as.tone);
  const light = look.light === 'hour' ? lightAt(as.hour ?? 12) : look.light;
  // a page that follows the clock turns by itself; one its maker made dark is dark already
  const clock = look.light === 'hour' && isLight(look) ? CLOCK[light] : 0;
  const night = clamp(dial.night + clock, -1, 1);
  const { messy, loud, worn } = dial;

  let { ground, paper } = inLight({ ground: ground0, paper: paper0 }, night);
  const aged = (colour: string, strength: number) => {
    const { l, c, h } = lch(colour);
    const strong = 1 + (loud > 0 ? 0.5 : 0.22) * loud * strength;
    const faded = worn > 0 ? 1 - 0.3 * worn : 1 - 0.06 * worn;
    return hex({ l, c: c * strong * faded, h });
  };
  ground = aged(ground, 1);
  paper = aged(paper, 1);
  if (worn > 0) {
    // old paper yellows, whatever it was
    ground = between(ground, hex({ l: lch(ground).l - 0.03, c: 0.045, h: 82 }), worn * 0.4);
    paper = between(paper, hex({ l: lch(paper).l - 0.04, c: 0.055, h: 82 }), worn * 0.5);
  }

  // one ink for ground and paper; where dusk leaves none that reads on both, the paper moves up to its ground
  const { c, h } = lch(ink0);
  const dark = lch(ink0).l < 0.5 ? ink0 : hex({ l: 0.2, c: Math.min(c, 0.05), h });
  const pale = lch(ink0).l >= 0.5 ? ink0 : hex({ l: 0.95, c: Math.min(c, 0.03), h });
  let ink = ink0;
  for (let i = 0; i <= 10; i++) {
    const on = [ground, paper];
    const [a, b] = [readable(dark, on, 5.5), readable(pale, on, 5.5)];
    ink = least(a, on) >= least(b, on) ? a : b;
    const own = readable(ink0, on, 5.5);
    if (lch(ink0).l < 0.5 === lch(own).l < 0.5 && least(own, on) >= 4.5) ink = own;
    if (least(ink, on) >= 4.5) break;
    paper = i < 9 ? between(paper, ground, 0.25) : ground;
  }
  const on = [ground, paper];
  // small words need more on a cloth or a wall, whose threads and joints are darker than its colour
  const need = ROUGH.has(look.ground.sort) ? 5.6 : 4.5;

  const accents = (colour: string) => {
    const { l, c: strong, h: hue } = lch(aged(colour, 0.8));
    const moved = night > 0 ? mix(l, Math.max(l, 0.66), night * 0.7) : l;
    let one = hex({ l: moved + (worn > 0 ? 0.03 * worn : 0), c: strong, h: hue });
    // still told from the wall it stands on
    const up = lch(ground).l < 0.5;
    for (let i = 0; i < 60 && contrast(one, ground) < 1.7; i++) {
      const now = lch(one);
      one = hex({ ...now, l: now.l + (up ? 0.012 : -0.012) });
    }
    return one;
  };
  const accent = accents(accent0);
  // quiet is not grey: it is fewer
  const second = loud < 0 ? between(accents(second0), ink, -loud * 0.85) : accents(second0);

  // where a colour of its own can't be read on both, words are in the ink
  const said = (colour: string) => {
    const one = readable(colour, on, need);
    return least(one, on) >= 4.5 ? one : ink;
  };

  return {
    ground,
    paper,
    ink,
    accent,
    second,
    soft: said(between(ink, ground, 0.3)),
    line: between(ink, ground, 0.8),
    accentWords: said(accent),
    secondWords: said(second),
    onAccent: wordsOn(accent),
    onSecond: wordsOn(second),
    light: night > 0.6 ? 'night' : night > 0.25 && light === 'day' ? 'dusk' : light,
    lit: clamp(({ day: 0.55, dusk: 0.85, night: 1 } as const)[light] + night * 0.5, 0.15, 1),
    night,
    messy,
    loud,
    worn,
    jump: jumpOf(dial),
    weight: Math.round((700 + (loud > 0 ? 150 : 200) * loud) / 10) * 10,
    wear: clamp(worn, 0, 1),
  };
}

/**
 * How far a thing leans when the page is looser than it was made, in degrees: the same for this thing every time. What lies in a
 * loose band may lean more than what stands in a row, and nothing ever leans so far that it leaves the page.
 */
export function lean(dressed: Pick<Dressed, 'messy'>, id: string, loose = false): number {
  if (dressed.messy <= 0) return 0;
  const n = Number.parseInt(nameOf(id).slice(1, 6), 36);
  const by = chance(n, 7, 3) * 2 - 1;
  return (Math.sign(by) + by * 2) * (loose ? 1.6 : 1) * dressed.messy;
}
/** What is left of the maker's own angle when the page is straighter than it was made. */
export const straight = (dressed: Pick<Dressed, 'messy'>): number => 1 + Math.min(0, dressed.messy);
