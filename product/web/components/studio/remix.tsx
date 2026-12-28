'use client';

import { applied } from '@hrizzup/remix';
import { useMemo, useState } from 'react';
import { Deck } from '@/components/remix/deck.tsx';
import type { Acts } from '@/components/remix/dials.tsx';
import { Four } from '@/components/remix/four.tsx';
import { Pour } from '@/components/remix/pour.tsx';
import { useDesk } from './desk.ts';
import { intoSight } from './sight.ts';

/** How a piece of ours changes the page in the studio. What it thought of is never taken for the person's own idea. */
function useOurs(): Required<Acts> {
  const { page, step, show } = useDesk();
  return useMemo(
    () => ({
      step: (move, how) => step(move, { idea: true, ...how }),
      show: (move) => show(move && applied(page, move.ops)),
    }),
    [page, step, show],
  );
}

/** Four other ways for what is chosen, or for the whole page. */
export function MoreLikeThis() {
  const { page, room, files, chosen } = useDesk();
  const { step } = useOurs();
  // One of the four can put something else in its place. What it is about stays the same until something else is chosen.
  const [about, setAbout] = useState(chosen?.id ?? 'page');
  if (chosen && chosen.id !== about) setAbout(chosen.id);
  return <Four what={about} page={page} room={room} files={files} step={step} />;
}

/** The pile of small ideas. A card that asks for a photo or a drawing opens the way to it. */
export function Cards() {
  const { page, room, files, sheet, setOpen } = useDesk();
  return (
    <Deck
      {...useOurs()}
      page={page}
      room={room}
      files={files}
      see={(id) => intoSight(sheet(), id)}
      bring={(what) => setOpen({ what: what === 'photo' ? 'add' : 'draw' })}
    />
  );
}

/** One thing of the page poured into another. */
export function PourOver() {
  const { page, files, chosen } = useDesk();
  return (
    <Pour
      {...useOurs()}
      page={page}
      files={files}
      on={chosen?.sort === 'thing' ? chosen.id : undefined}
    />
  );
}
