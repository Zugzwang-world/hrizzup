import { chance, nameOf } from '@hrizzup/letters';
import {
  type Dials,
  type Dressed,
  dress,
  type Hour,
  isPrint,
  type Look,
  lean,
  straight,
  type Thing,
} from '@hrizzup/remix';
import type { CSSProperties } from 'react';
import tape1 from './ties/tape-1.webp';
import tape2 from './ties/tape-2.webp';
import tape3 from './ties/tape-3.webp';

const TAPE = [tape1.src, tape2.src, tape3.src];
type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** What the dials do to pictures and to whatever holds them, as `hold.css` reads it. */
function turnedTo(now: Dressed): Vars {
  return {
    '--dark': round(Math.max(0, now.night)),
    '--wear': round(now.wear),
    '--strong': round(now.loud),
  };
}
const round = (n: number) => Math.round(n * 1000) / 1000;
const isTurned = (now: Dressed) => now.night > 0.01 || now.wear > 0.01 || Math.abs(now.loud) > 0.01;

/** For the page itself. */
export function pageDials(now: Dressed): { 'data-dials'?: ''; style: Vars } {
  return {
    ...(isTurned(now) ? { 'data-dials': '' as const } : {}),
    style: { ...turnedTo(now), '--straight': round(straight(now)), '--page-jump': now.jump },
  };
}

/** The five colours as they are drawn now, for whoever works from five. */
export const fiveOf = (now: Dressed): Look['colours'] => [
  now.ground,
  now.paper,
  now.ink,
  now.accent,
  now.second,
];

const BY_HAND = new Set(['tape', 'pin', 'clip']);

/** For one thing: what holds it, how it leans, what its own dials do to it. */
export function thingDials(
  thing: Pick<Thing, 'id' | 'is' | 'tie' | 'tone'>,
  look: Look,
  now: Dressed,
  loose: boolean,
  hour?: Hour,
): {
  tie: Look['tie'];
  note: boolean;
  torn: CSSProperties | undefined;
  data: Record<string, string | undefined>;
  style: Vars;
} {
  // the page's way of holding is for pictures; words and elements are held when somebody says so
  const tie = thing.tie ?? (isPrint(thing.is) ? look.tie : 'bare');
  const own = thing.tone
    ? dress(look, { tone: thing.tone, ...(hour === undefined ? {} : { hour }) })
    : now;
  const n = Number.parseInt(nameOf(thing.id).slice(1, 6), 36);
  const angle = BY_HAND.has(tie) || loose ? lean(own, thing.id, loose) : 0;
  const print = isPrint(thing.is);
  return {
    tie,
    note:
      !!thing.tie &&
      thing.tie !== 'bare' &&
      !print &&
      thing.is.startsWith('own/') &&
      !CUT.has(thing.is),
    torn:
      thing.is === 'own/picture' &&
      own.messy > 0.55 &&
      (BY_HAND.has(tie) || loose) &&
      chance(n, 5, 1) < 0.7
        ? torn(n)
        : undefined,
    data: {
      'data-tie': tie,
      'data-worn': own.wear > 0.01 && print ? '' : undefined,
      'data-dials': thing.tone && isTurned(own) ? '' : undefined,
    },
    style: {
      ...(thing.tone ? { ...turnedTo(own), '--page-jump': own.jump } : {}),
      ...(angle ? { '--lean': `${round(angle)}deg` } : {}),
      ...(tie === 'bare' || tie === 'frame'
        ? {}
        : {
            '--tape': `url("${TAPE[n % 3]}")`,
            '--tape-too': `url("${TAPE[(n + 1) % 3]}")`,
            // a strip somebody put on straight, or in a hurry
            '--tape-turn': `${round((chance(n, 2, 1) * 2 - 1) * 5 * (1 + own.messy * (own.messy < 0 ? 1 : 0.8)))}deg`,
          }),
    },
  };
}
/** For the place a thing has in a loose band: how much of its maker's angle its own dial leaves. */
export function placeDials(thing: Pick<Thing, 'tone'>, look: Look): Vars {
  return thing.tone?.messy === undefined
    ? {}
    : { '--straight': round(straight(dress(look, { tone: thing.tone }))) };
}
/** These have no paper of their own to be fastened by. */
const CUT = new Set(['own/cut', 'own/ink']);

/** One torn edge, at the foot: a line that wanders, with small teeth. The print is gone a little sooner than its paper. */
function torn(seed: number): CSSProperties {
  const steps = 26;
  const paper: string[] = [];
  const print: string[] = [];
  let slow = 0;
  for (let i = 0; i <= steps; i++) {
    slow = slow * 0.8 + (chance(seed, 11, i) - 0.5) * 9;
    const deep = 9 + slow + (chance(seed, 13, i) - 0.5) * 5;
    const white = 2 + chance(seed, 17, i) ** 2 * 10;
    const x = `${Math.round((100 - (i / steps) * 100) * 10) / 10}%`;
    paper.push(`${x} calc(100% - ${round(Math.max(1, deep))}px)`);
    print.push(`${x} calc(100% - ${round(Math.max(1, deep) + white)}px)`);
  }
  const shape = (line: string[]) => `polygon(0 0, 100% 0, ${line.join(', ')})`;
  return { '--torn-paper': shape(paper), '--torn-print': shape(print) } as CSSProperties;
}

export type { Dials };
