import type { Box, FileFacts, Look, Thing } from '@hrizzup/page';
import { wideBox } from '@hrizzup/page';
import { type Dressed, dress } from '@hrizzup/remix';
import type { CSSProperties } from 'react';
import { groundStyle, lookStyle } from '@/components/remix/ground.ts';
import { type Behind, coloursOn, isBehind } from './colours.ts';

type Files = Readonly<Record<string, FileFacts>>;

/** A page's look as it is drawn now: its dials turned, the hour of its owner's day in it. */
export type Dress = { dressed: Dressed; five: Look['colours']; hour?: number };

export function dressOf(look: Look, hour?: number): Dress {
  const dressed = dress(look, hour === undefined ? {} : { hour });
  const { ground, paper, ink, accent, second } = dressed;
  return {
    dressed,
    five: [ground, paper, ink, accent, second],
    ...(hour === undefined ? {} : { hour }),
  };
}

/** Grounds with joints, checks and folds that small words would get lost in. */
const DEEP: ReadonlySet<string> = new Set([
  'boards',
  'brick',
  'cracked',
  'crumpled',
  'gingham',
  'shed',
]);

/** Whether small words standing straight on this ground can't be trusted to be read, and so bring a sheet of the page's paper. */
export function busy(ground: Look['ground'] | undefined): 'photo' | 'deep' | undefined {
  if (!ground || ground.sort === 'plain') return undefined;
  if (ground.sort === 'photo') return 'photo';
  return DEEP.has(ground.is ?? '') ? 'deep' : undefined;
}

/** Real paper, cloth, wood or wall: nothing on it is ever set in a paler ink. */
const isRough = ({ sort }: Look['ground']): boolean => sort !== 'plain' && sort !== 'sky';

const behind = (ground: Look['ground']): Behind =>
  ground.sort === 'plain' && isBehind(ground.is) ? ground.is : 'ground';

/** What lies under a page or a band, and the colours of whatever stands on it. */
export function under(ground: Look['ground'], { dressed, five }: Dress, files: Files) {
  const photo = ground.file ? files[ground.file] : undefined;
  const colours = coloursOn(five, behind(ground));
  return {
    ...colours,
    ...(isRough(ground) ? { '--soft': colours['--words'] } : {}),
    ...groundStyle(ground, dressed, photo && (photo.sizes?.at(-1)?.[1] ?? photo.url)),
  } as CSSProperties;
}

/** Everything a page's look gives to whatever stands on it: its typefaces, its colours, what lies under it. */
export const pageStyle = (look: Look, now: Dress, files: Files): CSSProperties => ({
  ...lookStyle(look, now.hour === undefined ? {} : { hour: now.hour }),
  ...under(look.ground, now, files),
});

/** The look that a title on this band is drawn in: it has to stand off what is really behind it. */
export function dressedOn(ground: Look['ground'] | undefined, { dressed }: Dress): Dressed {
  return ground ? { ...dressed, ground: dressed[behind(ground)] } : dressed;
}

const units = (box: Box, name: string) => ({
  [`--${name}x`]: Number(box.x) || 0,
  [`--${name}y`]: Number(box.y) || 0,
  [`--${name}w`]: Number(box.w) || 0,
  [`--${name}h`]: Number(box.h) || 0,
  [`--${name}r`]: `${Number(box.r) || 0}deg`,
});

/** Where a loose thing lies, on a phone and on a laptop, for the style sheet to pick from. */
export const looseStyle = (at: NonNullable<Thing['at']>): CSSProperties =>
  ({ ...units(at.phone, 'p'), ...units(wideBox(at), 'w') }) as CSSProperties;
