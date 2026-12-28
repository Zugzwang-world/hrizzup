'use client';

import type { Band } from '@hrizzup/page';
import { applied } from '@hrizzup/remix';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { picturesOf } from '@/components/remix/bits.ts';
import type { Acts } from '@/components/remix/dials.tsx';
import { LookPicks } from '@/components/remix/look-picks.tsx';
import { Button } from '@/components/ui/button.tsx';
import { says } from '@/content/words/studio.ts';
import { remix } from '@/content/words/studio-remix.ts';
import { useDesk } from './desk.ts';
import fieldStyles from './fields.module.css';
import { StandsOn, standsOn } from './stands-on.tsx';

/** The part that was chosen, or else the one that fills most of the screen above the drawer. */
function useSeen(): Band | undefined {
  const { page, chosen, sheet } = useDesk();
  const [seen, setSeen] = useState<string>();
  useEffect(() => {
    const half = window.innerHeight * 0.55;
    const high = (node: Element) => {
      const { top, bottom } = node.getBoundingClientRect();
      return Math.min(bottom, half) - Math.max(top, 0);
    };
    const [first] = [...(sheet()?.querySelectorAll<HTMLElement>('[data-band]') ?? [])]
      .map((node) => ({ id: node.dataset.band, high: high(node) }))
      .sort((a, b) => b.high - a.high);
    setSeen(first && first.high > 0 ? first.id : undefined);
  }, [sheet]);
  const at =
    chosen?.sort === 'band'
      ? chosen.id
      : (page.things.find((one) => one.id === chosen?.id)?.band ?? seen);
  return page.bands.find((one) => one.id === at);
}

/** How the whole page looks, a layer at a time; first of all what the part one is looking at stands on. */
export function Look() {
  const { page, files, chosen, choose, step, show, setOpen } = useDesk();
  const seen = useSeen();
  // Whoever looks at a red part and wants another red finds here which of the five that is.
  const own = seen && standsOn(seen);
  const pictures = useMemo(() => picturesOf(page, files), [page, files]);
  const tried = useCallback(
    (move: Parameters<NonNullable<Acts['show']>>[0]) => show(move && applied(page, move.ops)),
    [show, page],
  );
  return (
    <div className={fieldStyles.all}>
      {seen && (chosen || seen.ground) && <StandsOn band={seen} label={says.look.here} />}
      <LookPicks
        page={page}
        pictures={pictures}
        step={step}
        show={tried}
        {...(own === undefined || own === null ? {} : { here: own })}
      />
      <Button
        onClick={() => {
          choose(null);
          setOpen({ what: 'four' });
        }}
      >
        {remix.whole}
      </Button>
    </div>
  );
}
