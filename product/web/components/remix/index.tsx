'use client';

import type { Look, Page, Records, Thing } from '@hrizzup/page';
import { four, type Turn } from '@hrizzup/remix';
import { Button } from '@/components/ui/button.tsx';
import { Slider } from '@/components/ui/slider.tsx';

export type FourProps = {
  /** The thing to vary; null for the whole page. */
  thing: Thing | null;
  page: Page;
  shelf: Records;
  onPick: (turn: Turn) => void;
};

/** "Four like this": four different ideas of what something could be. */
export function Four({ thing, page, onPick }: FourProps) {
  return (
    <ul>
      {four(page, thing?.id ?? null).map((turn) => (
        <li key={turn.says}>
          <Button kind="plain" onClick={() => onPick(turn)}>
            {turn.says}
          </Button>
        </li>
      ))}
    </ul>
  );
}

export type DialsProps = {
  dials: Look['dials'];
  onTurn: (to: Partial<Look['dials']>) => void;
};

const DIALS = [
  ['night', 'Day', 'Night'],
  ['messy', 'Straight', 'Loose'],
  ['loud', 'Quiet', 'Loud'],
  ['worn', 'New', 'Worn'],
] as const;

/** One slider for each dial of a look. */
export function Dials({ dials, onTurn }: DialsProps) {
  return DIALS.map(([dial, from, to]) => (
    <Slider
      key={dial}
      label={`${from} to ${to}`}
      value={dials[dial]}
      onChange={(value) => onTurn({ [dial]: value })}
    />
  ));
}
