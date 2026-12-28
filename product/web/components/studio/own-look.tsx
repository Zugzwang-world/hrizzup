'use client';

import type { Thing } from '@hrizzup/page';
import { applied, dialsOf } from '@hrizzup/remix';
import { useMemo } from 'react';
import { picturesOf } from '@/components/remix/bits.ts';
import { Dials } from '@/components/remix/dials.tsx';
import { Held } from '@/components/remix/look-picks.tsx';
import { remix } from '@/content/words/studio-remix.ts';
import { useDesk } from './desk.ts';
import fieldStyles from './fields.module.css';

/** Things that stand on paper of their own, or get some when they are held. */
const HOLDABLE = new Set(['own/picture', 'own/pictures', 'own/words', 'own/facts', 'own/day']);

/** The four dials and what holds it, for one thing by itself. */
export function OwnLook({ thing }: { thing: Thing }) {
  const { page, files, step, show } = useDesk();
  const own = files && thing.is === 'own/picture' ? JSON.stringify(thing.fill) : '';
  const pictures = useMemo(() => {
    const all = picturesOf(page, files);
    return [...all.filter((one) => own.includes(one.id)), ...all];
  }, [page, files, own]);
  const isHeld = HOLDABLE.has(thing.is) || !thing.is.startsWith('own/');
  if (!isHeld && !dialsOf(page, thing.id).length) return null;
  return (
    <details className={fieldStyles.pieces}>
      <summary>{remix.own}</summary>
      <Dials
        page={page}
        on={thing.id}
        step={step}
        show={(move) => show(move && applied(page, move.ops))}
      />
      {isHeld ? <Held page={page} pictures={pictures} step={step} thing={thing} /> : null}
    </details>
  );
}
