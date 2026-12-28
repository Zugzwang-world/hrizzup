'use client';

import { type By, bandsOf, LIMITS, type Thing } from '@hrizzup/page';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { flushSync } from 'react-dom';
import { Sheet } from '@/components/sheet/sheet.tsx';
import { Offline } from '@/components/ui/offline.tsx';
import { toast } from '@/components/ui/toast.ts';
import { people } from '@/content/words/people.ts';
import { says } from '@/content/words/studio.ts';
import { nudge, takeOff, thingOf } from './acts.ts';
import { Bars } from './bars.tsx';
import { type Chosen, type Desk, DeskContext, type Open } from './desk.ts';
import { Drawers } from './drawers.tsx';
import { hand, type Target } from './hand.ts';
import { OnPage } from './ideas/on-page.tsx';
import { type Guide, useGuide } from './ideas/use-guide.ts';
import { lift, pinch } from './lifting.ts';
import { linksOf } from './links/store.ts';
import { type Standing, type Start, useDraft } from './open.ts';
import { recordOf } from './records.ts';
import { Ring } from './ring.tsx';
import { type Places, places, slide } from './slide.ts';
import { sourceOf } from './source.ts';
import styles from './studio.module.css';
import { bringFiles, onTheWay } from './travel.ts';
import { useIncoming } from './use-incoming.ts';
import './hand.css';
import './ai/mark.css';
import { type Typing, type } from './typing.ts';

const Here = lazy(() => import('./ai/here.tsx').then((one) => ({ default: one.Here })));
const Draw = lazy(() => import('./draw.tsx').then((one) => ({ default: one.Draw })));

export type StudioProps = {
  id: string;
  start: Start;
  /** The drawer that stands open at first: `/studio/ai` is the studio with "Your AI" open. */
  openAt?: 'ai' | 'share';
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

/** The studio opens a draft only in the browser: until then the page stands there as the server drew it. */
export function Studio(props: StudioProps) {
  const draft = useDraft(props.id, props.start);
  return draft ? <AtWork {...props} draft={draft} /> : <Waiting {...props} />;
}

function Waiting({ start }: StudioProps) {
  return (
    <div className={styles.studio} aria-busy="true">
      <div className={styles.stage} data-stage="">
        <Sheet page={start.page} files={start.files} mode="edit" awake={false} />
      </div>
    </div>
  );
}

function AtWork({ draft, openAt, at }: StudioProps & { draft: Standing }) {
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
  const guiding = useRef<Guide>({ standing: null, stand: async () => false, leave: () => {} });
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
        ref = draft.do(act.ops, act.says, more);
      };
      if (at && before) {
        flushSync(does);
        slide(at, before);
      } else does();
      const made = ref ?? undefined;
      if (how.undo && made) {
        toast({ says: how.undo, act: { says: says.undo, do: () => draft.undo(made) } });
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
  // Which links there are is asked once the page stands: adding something says what they show of it.
  useEffect(() => {
    const later = setTimeout(() => void linksOf(draft.id).load(), 1500);
    return () => clearTimeout(later);
  }, [draft]);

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
      tryOn: (idea) => guiding.current.stand(idea, true),
    }),
    [draft, page, room, files, now, open, setOpen, step, bring, sheet],
  );
  const live = useRef(desk);
  live.current = desk;
  const busy = useCallback(
    () => Boolean(live.current.open ?? typing.current ?? draft.live.ai),
    [draft],
  );
  const guide = useGuide(live, busy);
  guiding.current = guide;
  const { standing } = guide;

  useHand(stage, live, typing, line, off);
  useKeys(live, typing);
  useIncoming(stage, live, line);

  const empty = bandsOf(page, room).length === 0;
  const drawn = useMemo(
    () => (
      <Sheet
        page={standing?.page ?? page}
        room={room}
        files={files}
        mode="edit"
        awake
        foot={empty ? <Nothing add={() => setOpen({ what: 'add' })} /> : null}
      />
    ),
    [standing, page, room, files, empty, setOpen],
  );

  return (
    <DeskContext value={desk}>
      <div
        className={styles.studio}
        data-open={open ? open.what : undefined}
        data-panel={hasPanel ? '' : undefined}
      >
        <Offline says={says.offline} />
        <Bars view={view} setView={setView} />
        {page.gift && (
          <p className={styles.ribbon} dir="auto">
            {people.gift.ribbon(page.gift.to, page.gift.from)}
          </p>
        )}
        <div ref={stage} className={styles.stage} data-stage="" data-view={view}>
          {drawn}
          {standing ? (
            <OnPage key={standing.idea.id} stage={stage} standing={standing} guide={guide} />
          ) : (
            <Ring stage={stage} typing={typing} />
          )}
          <div ref={line} className={styles.landing} aria-hidden="true" />
          <div ref={marks} className="hz-marks" aria-hidden="true" />
        </div>
        <div ref={off} className={styles.off} data-aside="off" aria-hidden="true">
          {says.off}
        </div>
        <Drawers />
        <Suspense>
          <Here marks={marks} />
        </Suspense>
        {open?.what === 'draw' && (
          <Suspense>
            <Draw
              at={open.at}
              thing={open.id ? page.things.find((one) => one.id === open.id) : undefined}
            />
          </Suspense>
        )}
      </div>
    </DeskContext>
  );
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

/** Which words of a chosen thing a tap wants to write: the one under the finger, or the only one there is. */
export function writeAt(
  desk: Desk,
  typing: { current: Typing | null },
  thing: Thing,
  field: HTMLElement,
  x?: number,
  y?: number,
): void {
  typing.current?.end(true);
  const name = field.dataset.field as string;
  const [side, key = ''] = name.split('/');
  const spec = side === 'fill' ? recordOf(thing)?.fill[key] : undefined;
  if (!spec || (spec.kind !== 'text' && spec.kind !== 'long_text')) return;
  const { at } = sourceOf(desk.page, thing, name);
  const id = thing.id;
  desk.setOpen(null);
  typing.current = type(field, {
    lines: spec.kind === 'long_text',
    most: spec.max,
    x,
    y,
    onEnd: (text) => {
      typing.current = null;
      field.closest('[data-thing]')?.removeAttribute('data-writing');
      if (text !== null) {
        desk.step({ ops: [{ do: 'set', at, to: text }], says: `Wrote “${short(text)}”` });
        return;
      }
      // Something added and left empty again was never meant.
      const still = thingOf(desk.draft.page, id);
      if (still && !field.textContent?.trim() && isEmpty(still)) {
        desk.choose(null);
        desk.step(takeOff(desk.draft.page, id));
      }
    },
  });
  field.closest('[data-thing]')?.setAttribute('data-writing', '');
}

/** The page's own name and its one line, written where they stand like any other words. */
function writeName(
  desk: Desk,
  typing: { current: Typing | null },
  field: HTMLElement,
  x: number,
  y: number,
): void {
  const at = field.dataset.field;
  if (at !== 'name' && at !== 'line') return;
  desk.setOpen(null);
  desk.choose(null);
  typing.current = type(field, {
    lines: false,
    most: LIMITS[at],
    x,
    y,
    onEnd: (text) => {
      typing.current = null;
      if (text) desk.step({ ops: [{ do: 'set', at, to: text }], says: `Wrote “${short(text)}”` });
      else if (text === '' && at === 'line' && desk.draft.page?.line) {
        desk.step({ ops: [{ do: 'cut', at }], says: says.wrote.noLine });
      }
    },
  });
}

const isEmpty = (thing: Thing) =>
  Object.values((thing.fill ?? {}) as object).every((value) => value === '' || value === undefined);

const short = (text: string) => {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > 40 ? `${line.slice(0, 39).trimEnd()}…` : line;
};

/** The finger on the page. It is put on once and always asks for the page as it is now. */
function useHand(
  stage: React.RefObject<HTMLDivElement | null>,
  live: React.RefObject<Desk>,
  typing: React.RefObject<Typing | null>,
  line: React.RefObject<HTMLDivElement | null>,
  off: React.RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const root = stage.current;
    if (!root) return;

    const tap = (target: Target, x: number, y: number) => {
      const desk = live.current;
      typing.current?.end(true);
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
      if (thing && id) {
        const again = chosen?.sort === 'thing' && chosen.id === id;
        const typed = recordOf(thing);
        if (!again) {
          desk.choose({ sort: 'thing', id });
          // Its drawer is open: it goes on with the next thing that was tapped.
          if (desk.open?.what !== 'change') desk.setOpen(null);
          return;
        }
        if (target.field && typed) writeAt(desk, typing, thing, target.field, x, y);
        else
          desk.setOpen({
            what: 'change',
            ...(target.item ? { item: target.item.dataset.item as string } : {}),
          });
        return;
      }
      if (target.field) return writeName(desk, typing, target.field, x, y);
      const band = target.band?.dataset.band;
      desk.setOpen(null);
      desk.choose(band ? { sort: 'band', id: band } : null);
    };

    const lifted = (target: Target, x: number, y: number) => {
      if (!target.thing || !line.current || !off.current) return null;
      typing.current?.end(true);
      live.current.setOpen(null);
      return lift({ live, line: line.current, off: off.current }, target, x, y);
    };

    // Something new is written at once: whoever puts it on the page says so here.
    const write = (event: Event) => {
      const field = event.target instanceof HTMLElement ? event.target : null;
      const id = field?.closest<HTMLElement>('[data-thing]')?.dataset.thing;
      const thing = id ? thingOf(live.current.page, id) : undefined;
      if (field && thing) writeAt(live.current, typing, thing, field);
    };
    root.addEventListener('hz-write', write);
    const away = hand(root, {
      tap,
      lift: lifted,
      pinch: (target) => {
        typing.current?.end(true);
        const { chosen } = live.current;
        const id = chosen?.sort === 'thing' ? chosen.id : target.thing?.dataset.thing;
        return pinch(live, id);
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
  }, [stage, live, typing, line, off]);
}

/** The same without a finger: arrows move, Delete takes off, Escape lets go. */
function useKeys(live: React.RefObject<Desk>, typing: React.RefObject<Typing | null>) {
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const at = event.target instanceof HTMLElement ? event.target : null;
      if (at?.closest('input, textarea, select, dialog, [contenteditable]')) return;
      const desk = live.current;
      const { chosen, page } = desk;
      const strong = event.metaKey || event.ctrlKey;
      if (strong && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) desk.draft.redo();
        else desk.draft.undo();
        return;
      }
      if (event.key === 'Escape') {
        if (desk.open) desk.setOpen(null);
        else desk.choose(null);
        return;
      }
      if (!chosen || chosen.sort !== 'thing') return;
      const thing = thingOf(page, chosen.id);
      if (!thing) return;
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        desk.choose(null);
        desk.step(takeOff(page, thing.id), { glide: true, undo: says.offed });
      } else if (event.key === 'Enter' && !strong) {
        const field = desk
          .sheet()
          ?.querySelector<HTMLElement>(`[data-thing="${thing.id}"] [data-field]`);
        event.preventDefault();
        if (field) writeAt(desk, typing, thing, field);
        else desk.setOpen({ what: 'change' });
      } else if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
        event.preventDefault();
        const act = nudge(page, thing, event.key === 'ArrowUp' ? -1 : 1);
        desk.step(act, { glide: true });
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [live, typing]);
}
