'use client';

import { lazy, useEffect, useState } from 'react';
import { Drawer } from '@/components/ui/drawer.tsx';
import { says } from '@/content/words/studio.ts';
import { ideas } from '@/content/words/studio-ideas.ts';
import { studioAt } from './addresses.ts';
import { called, calledUp } from './called.ts';
import { Comes } from './comes.tsx';
import { useDesk } from './desk.ts';
import styles from './drawers.module.css';
import { NeedsPage } from './needs-page.tsx';
import { patient } from './patient.ts';
import { thingOf } from './thing.ts';
import { isTrial } from './try/ids.ts';
import { useWide } from './use-wide.ts';

// Each comes when it is opened: the studio itself starts with the hand alone.
const add = () => patient(() => import('./add.tsx'));
const change = () => patient(() => import('./change.tsx'));
const lines = () => patient(() => import('./lines.tsx'));
const look = () => patient(() => import('./look.tsx'));
const some = () => patient(() => import('./ideas/ideas.tsx'));
const Add = lazy(() => add().then((one) => ({ default: one.Add })));
const ChangeThing = lazy(() => change().then((one) => ({ default: one.ChangeThing })));
const ChangeBand = lazy(() => change().then((one) => ({ default: one.ChangeBand })));
const More = lazy(() => lines().then((one) => ({ default: one.More })));
const Steps = lazy(() => lines().then((one) => ({ default: one.Steps })));
const All = lazy(() => lines().then((one) => ({ default: one.All })));
const Look = lazy(() => look().then((one) => ({ default: one.Look })));
const Ideas = lazy(() => some().then((one) => ({ default: one.Ideas })));
const YourAi = lazy(() =>
  patient(() => import('./ai/your-ai.tsx')).then((one) => ({ default: one.YourAi })),
);
const Share = lazy(() =>
  patient(() => import('./share.tsx')).then((one) => ({ default: one.Share })),
);
const Who = lazy(() =>
  patient(() => import('./links/who.tsx')).then((one) => ({ default: one.Who })),
);
const RoomForm = lazy(() =>
  patient(() => import('./rooms.tsx')).then((one) => ({ default: one.RoomForm })),
);

/** Those that are opened all the time, fetched ahead so the first tap on one doesn't wait. */
export const fetchDrawers = () => Promise.all([change(), add(), lines(), look(), some()]);

/** One drawer at a time. Those about something on the page leave the page alive beside them. */
export function Drawers() {
  const desk = useDesk();
  const { open, setOpen, chosen, page } = desk;
  const close = () => setOpen(null);
  const thing = chosen?.sort === 'thing' ? thingOf(page, chosen.id) : undefined;
  const band = chosen?.sort === 'band' ? page.bands.find((one) => one.id === chosen.id) : undefined;
  const what = open?.what;
  const [talks, setTalks] = useState(false);

  useSight(what === 'change' ? chosen?.id : undefined);
  // On a laptop each of them is a panel beside the page, so nothing on it is ever covered.
  const wide = useWide();
  const trial = isTrial(desk.draft.id);

  return (
    <div className={styles.panels}>
      <Drawer
        open={what === 'change' && Boolean(thing ?? band)}
        onClose={close}
        beside
        tall="half"
        title={thing ? calledUp(thing) : says.band.title}
      >
        <Comes>
          {open?.what !== 'change' ? null : thing ? (
            <ChangeThing key={thing.id} thing={thing} field={open.field} />
          ) : band ? (
            <ChangeBand key={band.id} band={band} />
          ) : null}
        </Comes>
      </Drawer>
      <Drawer
        open={what === 'more' && Boolean(thing)}
        onClose={close}
        beside={wide}
        title={says.more}
      >
        <Comes>{what === 'more' && thing ? <More thing={thing} /> : null}</Comes>
      </Drawer>
      <Drawer
        open={what === 'add'}
        onClose={close}
        beside={wide}
        tall="full"
        title={says.add.title}
      >
        <Comes>{open?.what === 'add' ? <Add {...(open.at ? { at: open.at } : {})} /> : null}</Comes>
      </Drawer>
      <Drawer open={what === 'look'} onClose={close} beside tall="half" title={says.look.title}>
        <Comes>{what === 'look' ? <Look /> : null}</Comes>
      </Drawer>
      <Drawer
        open={what === 'ideas'}
        onClose={close}
        beside={wide}
        title={thing ? ideas.about(called(thing)) : ideas.title}
      >
        <Comes>
          {what === 'ideas' ? <Ideas {...(chosen ? { about: chosen.id } : {})} /> : null}
        </Comes>
      </Drawer>
      <Drawer open={what === 'share'} onClose={close} beside={wide} title={says.share.title}>
        <Comes>
          {what === 'share' ? (
            trial ? (
              <NeedsPage links={studioAt(desk.draft.id, '/links')} />
            ) : (
              <Share />
            )
          ) : null}
        </Comes>
      </Drawer>
      <Drawer
        open={what === 'ai'}
        onClose={close}
        beside
        tall={talks ? 'half' : 'fit'}
        title={says.bar.ai}
      >
        <Comes>{what === 'ai' ? trial ? <NeedsPage /> : <YourAi half={setTalks} /> : null}</Comes>
      </Drawer>
      <Drawer open={what === 'who'} onClose={close} beside={wide} title={says.whoSees}>
        <Comes>{open?.what === 'who' ? <Who things={open.things} /> : null}</Comes>
      </Drawer>
      <Drawer open={what === 'room'} onClose={close} beside={wide} title={says.rooms.title}>
        <Comes>
          {open?.what === 'room' ? <RoomForm {...(open.id ? { id: open.id } : {})} /> : null}
        </Comes>
      </Drawer>
      <Drawer open={what === 'steps'} onClose={close} beside={wide} title={says.steps.title}>
        <Comes>{what === 'steps' ? <Steps /> : null}</Comes>
      </Drawer>
      <Drawer open={what === 'all'} onClose={close} beside={wide} tall="full" title={says.all}>
        <Comes>{what === 'all' ? <All /> : null}</Comes>
      </Drawer>
    </div>
  );
}

/** What is being changed stays in sight: a phone's drawer covers the lower half, so the page moves up as far as it must. */
function useSight(id: string | undefined) {
  const { sheet } = useDesk();
  useEffect(() => {
    if (!id) return;
    const node = sheet()?.querySelector(`[data-thing="${id}"], [data-band="${id}"]`);
    if (!node) return;
    const later = setTimeout(() => {
      const rect = node.getBoundingClientRect();
      const phone = window.innerWidth < 900;
      const top = 72;
      const low = phone ? window.innerHeight * 0.45 : window.innerHeight - 80;
      if (rect.top >= top && rect.bottom <= low) return;
      const by = rect.height > low - top || rect.top < top ? rect.top - top : rect.bottom - low;
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({ top: by, behavior: calm ? 'auto' : 'smooth' });
    }, 60);
    return () => clearTimeout(later);
  }, [id, sheet]);
}
