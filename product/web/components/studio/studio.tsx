'use client';

import { type By, bandsOf, type Page } from '@hrizzup/page';
import {
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { flushSync } from 'react-dom';
import { type Around, AroundElements } from '@/components/sheet/around.ts';
import { Sheet } from '@/components/sheet/sheet.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { useGuest } from './ai/use-guest.ts';
import { Bars } from './bars.tsx';
import { type Chosen, type Desk, DeskContext, goesOn, type Open } from './desk.ts';
import { fetchGrip, grip, liftWithGrip, withGrip } from './grip.ts';
import { hand, type Target } from './hand.ts';
import type { Guide, Standing as Shown } from './ideas/use-guide.ts';
import { type Standing, type Start, useDraft } from './open.ts';
import { takeBack } from './page-of.ts';
import { patient } from './patient.ts';
import { Quietly } from './quietly.tsx';
import { type Places, places, slide } from './slide.ts';
import styles from './studio.module.css';
import { bringFiles, onTheWay } from './travel.ts';
import { isTrial } from './try/ids.ts';
import { useIncoming } from './use-incoming.ts';
import { useKnown } from './use-known.ts';
import { useTouched } from './use-touched.ts';
import './hand.css';
import './ai/mark.css';
import { still } from './still.ts';
import { thingOf } from './thing.ts';
import type { Typing } from './typing.ts';
import type { Holds } from './writing.ts';

const drawers = () => patient(() => import('./drawers.tsx'));
const Drawers = lazy(() => drawers().then((one) => ({ default: one.Drawers })));
const ring = () => patient(() => import('./ring.tsx'));
const Ring = lazy(() => ring().then((one) => ({ default: one.Ring })));
const guide = () => patient(() => import('./ideas/guiding.tsx'));
const Guiding = lazy(() => guide().then((one) => ({ default: one.Guiding })));
const Keys = lazy(() => patient(() => import('./keys.tsx')).then((one) => ({ default: one.Keys })));
const Here = lazy(() =>
  patient(() => import('./ai/here.tsx')).then((one) => ({ default: one.Here })),
);
const FirstLine = lazy(() =>
  patient(() => import('./first-line.tsx')).then((one) => ({ default: one.FirstLine })),
);
const Draw = lazy(() => patient(() => import('./draw.tsx')).then((one) => ({ default: one.Draw })));

/** Whoever only looks at the page gets what a hand needs after this long. */
const READS = 10_000;
/** The guide is fetched after this long, or at the first touch. */
const GUIDED = 30_000;
/** Whoever comes sees the page first, and then the one line about it. */
const GREETED = 2500;

export type StudioProps = {
  id: string;
  start: Start;
  /** The drawer that stands open at first: `/studio/ai` is the studio with "Your AI" open. */
  openAt?: 'ai' | 'share' | 'change';
  /** What is chosen at first: whoever comes from "Show me" stands before it. */
  at?: string;
};

/** The first thing that isn't scrolled away, or what is chosen when it is in sight. */
function lookedAt(stage: HTMLElement | null, chosen: Chosen) {
  const inSight = (node: Element) => {
    const { top, bottom } = node.getBoundingClientRect();
    return bottom > 80 && top < window.innerHeight ? { node, top } : null;
  };
  const node = chosen && stage?.querySelector(`[data-${chosen.sort}="${chosen.id}"]`);
  const found = node ? inSight(node) : null;
  if (found) return found;
  for (const node of stage?.querySelectorAll('[data-thing]') ?? []) {
    const seen = inSight(node);
    if (seen) return seen;
  }
  return null;
}

const wrong = (line: string) => toast({ says: line, kind: 'wrong' });

/** The studio opens a draft only in the browser. Until then the page stands there as the server drew it, and rests. */
export function Studio(props: StudioProps) {
  const { id, start } = props;
  const opened = useDraft(id, start);
  const resting = useMemo(() => still(id, start), [id, start]);
  return <AtWork {...props} draft={opened ?? resting} isOpen={opened !== null} />;
}

function AtWork({ draft, isOpen, openAt, at }: StudioProps & { draft: Standing; isOpen: boolean }) {
  const page = useSyncExternalStore(
    (changed) => draft.on(changed),
    () => draft.page,
    () => draft.page,
  );
  const stage = useRef<HTMLDivElement>(null);
  const [first] = useState(() => (at ? thingOf(draft.page, at) : undefined));
  const [room, setRoom] = useState(
    () => page.bands.find((one) => one.id === first?.band)?.room ?? '',
  );
  const [chosen, setChosen] = useState<Chosen>(first ? { sort: 'thing', id: first.id } : null);
  useEffect(() => {
    if (first)
      stage.current
        ?.querySelector(`[data-thing="${first.id}"]`)
        ?.scrollIntoView({ block: 'center' });
  }, [first]);
  const [open, setOpenNow] = useState<Open>(openAt ? { what: openAt } : null);
  // On a laptop the page gives way to a drawer. What somebody looks at stays where it is on their screen.
  const looked = useRef<{ node: Element; top: number } | null>(null);
  const setOpen = useCallback(
    (next: Open) => {
      looked.current = lookedAt(stage.current, chosen);
      // What the last one was only trying on goes with it at once, and an idea of ours makes room for what the next one shows.
      show(null);
      if (next) guiding.current?.leave('later');
      setOpenNow(next);
    },
    [chosen],
  );
  const hasPanel = open !== null && open.what !== 'draw';
  // biome-ignore lint/correctness/useExhaustiveDependencies: the page gives way when a panel comes and when it goes
  useLayoutEffect(() => {
    const was = looked.current;
    looked.current = null;
    if (!was?.node.isConnected) return;
    const by = was.node.getBoundingClientRect().top - was.top;
    if (Math.abs(by) > 1) window.scrollBy({ top: by, behavior: 'instant' });
  }, [hasPanel]);
  const [view, setView] = useState<'phone' | 'laptop'>('laptop');
  const files = useSyncExternalStore(
    (changed) => draft.on(changed),
    () => draft.files,
    () => draft.files,
  );

  const line = useRef<HTMLDivElement>(null);
  const off = useRef<HTMLDivElement>(null);
  const marks = useRef<HTMLDivElement>(null);
  const typing = useRef<Typing | null>(null);
  const guiding = useRef<Guide>(null);
  const sheet = useCallback(
    () => stage.current?.querySelector<HTMLElement>('[data-page="sheet"]') ?? null,
    [],
  );

  // What is chosen can go: by undo, or by somebody's own AI.
  const there =
    chosen &&
    (chosen.sort === 'thing'
      ? page.things.some((one) => one.id === chosen.id)
      : page.bands.some((one) => one.id === chosen.id));
  const now = there ? chosen : null;
  useKnown(page);
  // An element stands still under the hand, like everything here, until somebody tries it.
  const [trying, setTrying] = useState(false);
  const elements = useRef(new Map<string, Holds>());
  // The page as a drawer shows it before anything is kept.
  const [shown, show] = useState<Page | null>(null);
  const around = useMemo<Around>(
    () => ({
      touch: trying,
      hold: (id, frame) => {
        if (frame) elements.current.set(id, frame);
        else elements.current.delete(id);
      },
    }),
    [trying],
  );

  const step = useCallback<Desk['step']>(
    (act, how = {}) => {
      if (act.ops.length === 0) return;
      const at = how.glide ? sheet() : null;
      const before: Places | null = at ? places(at) : null;
      let ref: string | null = null;
      const does = () => {
        const more: { of?: string; now?: boolean; by?: By } = {};
        if (how.of) more.of = how.of;
        if (how.now) more.now = how.now;
        // What was our idea is never taken for theirs, whoever pressed the button.
        if (how.idea) more.by = { who: 'code', name: 'idea' };
        ref = draft.do([...act.ops], act.says, more);
      };
      if (at && before) {
        flushSync(does);
        slide(at, before);
      } else does();
      const made = ref ?? undefined;
      if (how.undo && made) {
        toast({ says: how.undo, act: { says: says.undo, do: () => takeBack(draft.id, made) } });
      }
    },
    [draft, sheet],
  );

  const bring = useCallback<Desk['bring']>(
    async (files) => {
      const { brought, no } = await bringFiles(draft, files);
      if (no > 0) wrong(says.photo.cant(no, brought.length));
      return brought;
    },
    [draft],
  );
  useEffect(() => {
    const line = (url: string, share: number | null) => {
      for (const image of sheet()?.querySelectorAll('img') ?? []) {
        const frame = image.getAttribute('src') === url ? image.parentElement : null;
        if (share === null) frame?.removeAttribute('data-comes');
        else {
          frame?.setAttribute('data-comes', '');
          frame?.style.setProperty('--hz-comes', String(share));
        }
      }
    };
    return onTheWay(line);
  }, [sheet]);

  const desk = useMemo<Desk>(
    () => ({
      draft,
      page,
      room,
      setRoom: (id) => {
        setChosen(null);
        setRoom(id);
        window.scrollTo(0, 0);
      },
      files,
      chosen: now,
      choose: setChosen,
      open,
      setOpen,
      step,
      bring,
      sheet,
      trying,
      setTrying,
      show,
      tryOn: async (idea) => (await guiding.current?.stand(idea, true)) ?? false,
    }),
    [draft, page, room, files, now, open, setOpen, step, bring, sheet, trying],
  );
  const live = useRef(desk);
  live.current = desk;
  const busy = useCallback(
    () => Boolean(live.current.open ?? typing.current ?? draft.live.ai),
    [draft],
  );
  // An idea that stands on the page, not put on yet: the page is drawn with it.
  const [standing, setStanding] = useState<Shown | null>(null);
  const [opened] = useState(Date.now);
  const [isTouched, setTouched] = useState(false);
  const [isGuided, setGuided] = useState(false);
  const [isGreeted, setGreeted] = useState(false);
  useEffect(() => {
    const soon = setTimeout(() => setGreeted(true), GREETED);
    const later = setTimeout(() => setGuided(true), GUIDED);
    return () => {
      clearTimeout(soon);
      clearTimeout(later);
    };
  }, []);

  useHand(stage, live, typing, elements, line, off);
  useKeys(live);
  useIncoming(stage, live, line);
  // What opens in the studio is fetched once somebody touches it: no tap waits, and only looking costs little. Without a connection
  // each says so itself when it is opened.
  useTouched((byHand) => {
    setTouched(true);
    if (byHand) setGuided(true);
    void Promise.all([
      ring(),
      fetchGrip(),
      drawers().then((one) => one.fetchDrawers()),
      isTrial(draft.id) && import('./try/rules.ts'),
      // Which links there are: whoever adds something is told what they show of it.
      import('./links/store.ts').then(({ linksOf }) => linksOf(draft.id).load()),
    ])
      .then(() => import('./copy-here.ts'))
      .then((one) => one.copyHere())
      .catch(() => {});
  }, READS);
  const isAiHere = useSomebodysAi(draft, open?.what === 'ai' && !isTrial(draft.id));

  const empty = bandsOf(page, room).length === 0;
  const drawn = useMemo(
    () => (
      <AroundElements value={around}>
        <Sheet
          page={standing?.page ?? shown ?? page}
          room={room}
          files={files}
          mode="edit"
          awake={isOpen}
          foot={empty ? <Nothing add={() => setOpen({ what: 'add' })} /> : null}
        />
      </AroundElements>
    ),
    [standing, shown, page, room, files, empty, setOpen, isOpen, around],
  );

  return (
    <DeskContext value={desk}>
      <div
        className={styles.studio}
        data-open={open ? open.what : undefined}
        data-panel={hasPanel ? '' : undefined}
        inert={!isOpen}
        aria-busy={!isOpen}
      >
        <Bars view={view} setView={setView} />
        {page.gift && (
          <p className={styles.ribbon} dir="auto">
            {says.gift.ribbon(page.gift.to, page.gift.from)}
          </p>
        )}
        <div ref={stage} className={styles.stage} data-stage="" data-view={view}>
          {isTouched && (
            <Quietly>
              <Keys stage={stage} typing={typing} />
            </Quietly>
          )}
          {drawn}
          {now && !standing && (
            <Quietly>
              <Ring stage={stage} typing={typing} />
            </Quietly>
          )}
          {isGuided && (
            <Quietly>
              <Guiding {...{ live, busy, opened, stage, standing, guiding }} stands={setStanding} />
            </Quietly>
          )}
          <div ref={line} className={styles.landing} aria-hidden="true" />
          <div ref={marks} className="hz-marks" aria-hidden="true" />
        </div>
        <div ref={off} className={styles.off} data-aside="off" aria-hidden="true">
          {says.off}
        </div>
        {isGreeted && !standing && (
          <Quietly>
            <FirstLine />
          </Quietly>
        )}
        {(open || isTouched) && (
          <Quietly asked={open !== null}>
            <Drawers />
          </Quietly>
        )}
        {isAiHere && (
          <Quietly>
            <Here marks={marks} />
          </Quietly>
        )}
        {open?.what === 'draw' && (
          <Quietly>
            <Draw
              at={open.at}
              thing={open.id ? page.things.find((one) => one.id === open.id) : undefined}
            />
          </Quietly>
        )}
      </div>
    </DeskContext>
  );
}

/** Whether somebody's own AI is on the page, or has been since the studio opened: what it did stays to be looked at after it left. */
function useSomebodysAi(draft: Standing, asked: boolean): boolean {
  const guest = useGuest(draft);
  const [was, setWas] = useState(false);
  const is = asked || guest !== undefined;
  useEffect(() => {
    if (is) setWas(true);
  }, [is]);
  return is || was;
}

/** A page with nothing on it yet says what could come first. */
function Nothing({ add }: { add: () => void }) {
  return (
    <section className="hz-band hz-way-one" data-own="">
      <div className={styles.nothing}>
        <p>{says.empty.says}</p>
        <button type="button" onClick={add}>
          {says.empty.act}
        </button>
      </div>
    </section>
  );
}

/** The finger on the page. It is put on once and always asks for the page as it is now. */
function useHand(
  stage: React.RefObject<HTMLDivElement | null>,
  live: React.RefObject<Desk>,
  typing: React.RefObject<Typing | null>,
  elements: React.RefObject<Map<string, Holds>>,
  line: React.RefObject<HTMLDivElement | null>,
  off: React.RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const root = stage.current;
    if (!root) return;

    const tap = (target: Target, x: number, y: number) => {
      const desk = live.current;
      typing.current?.end(true);
      desk.setTrying(false);
      const { chosen, page } = desk;
      const room = target.room?.dataset.room;
      if (room !== undefined) {
        // The page that is open already: its name can be changed.
        if (room === desk.room) desk.setOpen(room ? { what: 'room', id: room } : null);
        else desk.setRoom(room);
        return;
      }
      const id = target.thing?.dataset.thing;
      const thing = id ? thingOf(page, id) : undefined;
      const band = target.band?.dataset.band;
      if (goesOn(desk.open?.what)) {
        desk.choose(thing && id ? { sort: 'thing', id } : band ? { sort: 'band', id: band } : null);
        return;
      }
      if (thing && id) {
        const again = chosen?.sort === 'thing' && chosen.id === id;
        if (!again) {
          desk.choose({ sort: 'thing', id });
          // Its drawer is open: it goes on with the next thing that was tapped.
          if (desk.open?.what !== 'change') desk.setOpen(null);
          return;
        }
        const node = target.thing?.querySelector('[data-element] iframe');
        withGrip(({ writeAt, openAt }) => {
          if (node) return openAt(live, id, { node, holds: elements.current.get(id) }, x, y);
          if (target.field && writeAt(desk, typing, thing, target.field, x, y)) return;
          const item = target.item?.dataset.item;
          desk.setOpen({ what: 'change', ...(item ? { item } : {}) });
        });
        return;
      }
      const { field } = target;
      if (field) return withGrip((one) => one.writeName(desk, typing, field, x, y));
      desk.setOpen(null);
      desk.choose(band ? { sort: 'band', id: band } : null);
    };

    const lifted = (target: Target, x: number, y: number) => {
      if (!target.thing || !line.current || !off.current) return null;
      typing.current?.end(true);
      // Where it may land is measured on the page as it is, never on one that was only tried on.
      flushSync(() => live.current.setOpen(null));
      const around = { live, line: line.current, off: off.current };
      return liftWithGrip((one) => one.lift(around, target, x, y));
    };

    // Something new is written at once: whoever puts it on the page says so here.
    const write = (event: Event) => {
      const field = event.target instanceof HTMLElement ? event.target : null;
      const id = field?.closest<HTMLElement>('[data-thing]')?.dataset.thing;
      const thing = id ? thingOf(live.current.page, id) : undefined;
      if (field && thing) withGrip((one) => one.writeAt(live.current, typing, thing, field));
    };
    root.addEventListener('hz-write', write);
    const away = hand(root, {
      tap,
      lift: lifted,
      pinch: (target) => {
        typing.current?.end(true);
        const { chosen } = live.current;
        const id = chosen?.sort === 'thing' ? chosen.id : target.thing?.dataset.thing;
        return grip()?.pinch(live, id) ?? null;
      },
      rest: (target) => {
        if (!target.thing) return Number.POSITIVE_INFINITY;
        const { chosen } = live.current;
        return chosen?.sort === 'thing' && chosen.id === target.thing.dataset.thing ? 180 : 340;
      },
      busy: (node) => Boolean(node.closest('[data-typing], [data-own]')),
    });
    return () => {
      root.removeEventListener('hz-write', write);
      away();
    };
  }, [stage, live, typing, elements, line, off]);
}

/** Two keys that work from the first moment: undo, and letting go. The others come with `keys.tsx`. */
function useKeys(live: React.RefObject<Desk>) {
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const at = event.target instanceof HTMLElement ? event.target : null;
      if (at?.closest('input, textarea, select, dialog, [contenteditable]')) return;
      const desk = live.current;
      const strong = event.metaKey || event.ctrlKey;
      if (strong && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) desk.draft.redo();
        else desk.draft.undo();
        return;
      }
      if (event.ctrlKey && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        desk.draft.redo();
        return;
      }
      if (event.key === 'Escape') {
        if (desk.open) desk.setOpen(null);
        else desk.choose(null);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [live]);
}
