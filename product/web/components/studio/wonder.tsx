'use client';

import { lazy } from 'react';
import { Tabs } from '@/components/ui/tabs.tsx';
import { remix } from '@/content/words/studio-remix.ts';
import { Comes } from './comes.tsx';
import { useDesk, type Wondering } from './desk.ts';
import { Ideas } from './ideas/ideas.tsx';
import { patient } from './patient.ts';

const Cards = lazy(() =>
  patient(() => import('./remix.tsx')).then((one) => ({ default: one.Cards })),
);
const PourOver = lazy(() =>
  patient(() => import('./remix.tsx')).then((one) => ({ default: one.PourOver })),
);

/** What else the page could be, in three ways: ideas for it, a card from the pile, one thing poured into another. */
export function Wonder({ what }: { what: Wondering }) {
  const { chosen, setOpen } = useDesk();
  return (
    <Tabs
      label={remix.wonder.label}
      value={what}
      onChange={(id) => setOpen({ what: id as Wondering })}
      items={[
        {
          id: 'ideas',
          says: remix.wonder.ideas,
          body: <Ideas {...(chosen ? { about: chosen.id } : {})} />,
        },
        {
          id: 'cards',
          says: remix.wonder.cards,
          body: (
            <Comes>
              <Cards />
            </Comes>
          ),
        },
        {
          id: 'pour',
          says: remix.wonder.pour,
          body: (
            <Comes>
              <PourOver />
            </Comes>
          ),
        },
      ]}
    />
  );
}
