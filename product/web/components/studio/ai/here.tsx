'use client';

import type { Page } from '@hrizzup/page';
import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Dialog } from '@/components/ui/dialog.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { toast } from '@/components/ui/toast.ts';
import { ai as says } from '@/content/words/studio-ai.ts';
import type { Shown } from '@/lib/studio/draft.ts';
import { called } from '../called.ts';
import { ask, type Guest } from '../calls.ts';
import { roomOf } from '../clear.ts';
import { useDesk } from '../desk.ts';
import type { Standing } from '../open.ts';
import { places, slide } from '../slide.ts';
import { useWide } from '../use-wide.ts';
import { leftOver } from './answers.ts';
import styles from './here.module.css';
import { markOn } from './mark.ts';
import { changes, refsOf, touchedBy, turnOf } from './turns.ts';
import { useGuest } from './use-guest.ts';

/**
 * Somebody's own AI on the page: it knocks, it is here, it changes something, it asks. Nothing is locked meanwhile and the page never
 * moves by itself: what changes out of sight is pointed at from the edge.
 */
export function Here({ marks }: { marks: RefObject<HTMLDivElement | null> }) {
  const { draft } = useDesk();
  const guest = useGuest(draft);
  useMakesRoom(guest);
  return (
    <>
      <Knock draft={draft} guest={guest} />
      {guest && guest.state !== 'asks' && <Line draft={draft} guest={guest} />}
      <Turn guest={guest} marks={marks} />
    </>
  );
}

/** On a phone the drawer lies over the page: it goes when the AI is let in, and when it asks something, so that both are seen. */
function useMakesRoom(guest: Guest | undefined) {
  const { open, setOpen } = useDesk();
  const wide = useWide();
  const was = useRef(guest);
  useEffect(() => {
    const before = was.current;
    was.current = guest;
    if (wide || open?.what !== 'ai' || !guest || guest.state === 'asks') return;
    const isLetIn = before?.state === 'asks';
    const isAsked = guest.question !== undefined && guest.question.id !== before?.question?.id;
    if (isLetIn || (before && isAsked)) setOpen(null);
  }, [guest, open, setOpen, wide]);
}

function Knock({ draft, guest }: { draft: Standing; guest: Guest | undefined }) {
  const [sent, setSent] = useState<string | null>(null);
  const asks = guest?.state === 'asks';
  const name = guest?.name ?? '';
  const answer = async (yes: boolean) => {
    setSent(name);
    await ask('ai.let', { id: draft.id, yes, ...(name ? { name } : {}) });
    setSent(null);
  };
  return (
    <Dialog
      open={Boolean(asks)}
      onClose={() => void answer(false)}
      title={says.knock.title(name)}
      keep={says.knock.no}
      act={{
        says: says.knock.yes,
        kind: 'main',
        do: () => void answer(true),
        wait: sent === name && Boolean(name),
      }}
    >
      {says.knock.says}
    </Dialog>
  );
}

/** The line under the bar. It takes its room from the page, and the page stays where the eye had it. */
function Line({ draft, guest }: { draft: Standing; guest: Guest }) {
  const line = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const studio = line.current?.parentElement;
    const stage = studio?.querySelector('[data-stage]');
    if (!studio || !stage) return;
    const keep = (does: () => void) => {
      const before = stage.getBoundingClientRect().top;
      does();
      const by = stage.getBoundingClientRect().top - before;
      if (window.scrollY > 0 && by) window.scrollBy(0, by);
    };
    keep(() => studio.setAttribute('data-guest', ''));
    return () => keep(() => studio.removeAttribute('data-guest'));
  }, []);
  const { name, state, doing } = guest;
  const rests = state === 'rests';
  const words = rests
    ? says.here.rests(name)
    : doing
      ? says.here.doing(name, doing)
      : says.here.is(name);
  return (
    <div ref={line} className={styles.line} data-own="" data-aside="top">
      <p role="status" data-works={(!rests && doing) || undefined}>
        <span>{words}</span>
      </p>
      <Button kind="quiet" onClick={() => void ask('ai.rest', { id: draft.id, on: !rests })}>
        {rests ? says.here.goOn : says.here.pause}
      </Button>
      <Button
        kind="quiet"
        onClick={() =>
          void ask('ai.end', { id: draft.id }).then((done) => {
            if (done.ok) toast({ says: says.here.ended(name) });
          })
        }
      >
        {says.here.end}
      </Button>
    </div>
  );
}

function Question({
  draft,
  name,
  question,
  answered,
}: {
  draft: Standing;
  name: string;
  question: NonNullable<Guest['question']>;
  answered: (id: string) => void;
}) {
  return (
    <section className={styles.card} aria-label={says.question(name)}>
      <p dir="auto" role="status">
        {question.says}
      </p>
      <div className={styles.acts}>
        {question.answers.slice(0, 4).map((answer) => (
          <Button
            key={answer}
            onClick={() => {
              answered(question.id);
              void ask('ai.answer', { id: draft.id, question: question.id, answer });
            }}
          >
            {answer}
          </Button>
        ))}
      </div>
    </section>
  );
}

type Away = { id: string; name: string; way: 'up' | 'down' | 'room'; room: string };

const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What a step touched, by name, and the page it stands on. */
function firstOf(page: Page, step: Shown): { id: string; name: string; room: string } | null {
  const { things, bands } = touchedBy(page, step);
  const thing = page.things.find((one) => one.id === things[0]);
  const band = page.bands.find((one) => one.id === (thing?.band ?? bands[0]));
  if (!band) return null;
  return {
    id: thing?.id ?? band.id,
    name: thing ? called(thing).replace(/^the /, '') : (band.title ?? says.arrow.part),
    room: band.room,
  };
}

const nodeOf = (sheet: HTMLElement | null, id: string) =>
  sheet?.querySelector<HTMLElement>(`[data-thing="${id}"], [data-band="${id}"]`) ?? null;

/** Enough of it to be seen for what it is. */
const SOME = 16;
const inSight = (rect: DOMRect) => {
  const { bar, floor } = roomOf();
  return rect.bottom > bar + SOME && rect.top < floor - SOME;
};

function Turn({
  guest,
  marks,
}: {
  guest: Guest | undefined;
  marks: RefObject<HTMLDivElement | null>;
}) {
  const desk = useDesk();
  const { draft, open, sheet, setRoom } = desk;
  const steps = useSyncExternalStore(
    (changed) => draft.on(changed),
    () => draft.steps,
    () => draft.steps,
  );
  const left = useSyncExternalStore(
    leftOver.listen,
    () => leftOver.of(draft.id),
    () => leftOver.of(draft.id),
  );
  // What was there before this studio opened has been seen; so has what somebody kept or took back.
  const [known, setKnown] = useState(() => refsOf(draft.steps));
  const [over, setOver] = useState(false);
  const [shown, setShown] = useState(false);
  const [away, setAway] = useState<Away | null>(null);
  const [given, setGiven] = useState<string | null>(null);
  const question = guest?.question && guest.question.id !== given ? guest.question : null;
  const room = useRef(desk.room);
  room.current = desk.room;

  const lines = turnOf(steps, known);
  const doing = guest?.doing;

  // Its turn is over when it says nothing more for a moment.
  // biome-ignore lint/correctness/useExhaustiveDependencies: every new line starts the wait anew
  useEffect(() => {
    setOver(false);
    if (doing) return;
    const later = setTimeout(() => setOver(true), guest ? 4000 : 300);
    return () => clearTimeout(later);
  }, [lines.length, doing, Boolean(guest)]);

  useEffect(() => {
    let had = refsOf(draft.steps);
    return draft.on((news) => {
      if (news.what !== 'page') return;
      const fresh = draft.steps.filter(
        (step) => !had.has(step.ref) && step.by.who === 'ai' && step.undoes === undefined,
      );
      had = refsOf(draft.steps);
      const newest = fresh.at(-1);
      const at = sheet();
      if (!newest || !at) return;
      // The page is drawn anew after this; what stands elsewhere then slides there.
      const before = places(at);
      requestAnimationFrame(() => {
        slide(at, before);
        let seen = false;
        for (const step of fresh) {
          const { things, bands, whole } = touchedBy(draft.page, step);
          if (whole) seen = true;
          for (const id of things.length ? things : bands) {
            const node = nodeOf(at, id);
            const rect = node?.getBoundingClientRect();
            if (!node || !rect || !inSight(rect)) continue;
            seen = true;
            markOn(marks.current, node, step.by.name ?? '');
          }
        }
        const first = seen ? null : firstOf(draft.page, newest);
        if (!first) return setAway(null);
        const rect = nodeOf(at, first.id)?.getBoundingClientRect();
        const way =
          first.room !== room.current || !rect ? 'room' : rect.top < roomOf().bar ? 'up' : 'down';
        setAway({ ...first, way });
      });
    });
  }, [draft, sheet, marks]);

  // The pointer goes as soon as somebody has got there.
  useEffect(() => {
    if (!away || away.way === 'room') return;
    const look = () => {
      const rect = nodeOf(sheet(), away.id)?.getBoundingClientRect();
      if (!rect || inSight(rect)) setAway(null);
    };
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [away, sheet]);

  const go = useCallback(() => {
    if (!away) return;
    const scroll = () => {
      const node = nodeOf(sheet(), away.id);
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      node?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      if (node) markOn(marks.current, node, '');
    };
    if (away.way === 'room') setRoom(away.room);
    setAway(null);
    requestAnimationFrame(() => requestAnimationFrame(scroll));
  }, [away, sheet, setRoom, marks]);

  const end = () => {
    setKnown(refsOf(draft.steps));
    setShown(false);
    setAway(null);
    leftOver.set(draft.id, []);
  };
  const takeAll = () => {
    for (const step of [...lines].reverse()) draft.undo(step.ref);
    end();
    toast({ says: says.turn.taken });
  };

  // What is said in the drawer stands there with its own way back; two of them would only be noise.
  const inDrawer = open?.what === 'ai' && !guest;
  const roomName = away && draft.page.rooms.find((one) => one.id === away.room)?.name;
  const arrow = away && !open && (
    <button type="button" className={styles.arrow} data-way={away.way} data-own="" onClick={go}>
      <Icon name={away.way === 'up' ? 'up' : away.way === 'down' ? 'down' : 'next'} />
      <span>
        {away.way === 'room'
          ? says.arrow.room(roomName ?? draft.page.name)
          : says.arrow[away.way](away.name)}
      </span>
    </button>
  );
  return (
    <>
      {away?.way === 'up' && arrow}
      <div className={styles.low} data-own="">
        {away?.way !== 'up' && arrow}
        {question && guest ? (
          <Question draft={draft} name={guest.name} question={question} answered={setGiven} />
        ) : lines.length > 0 && !inDrawer ? (
          <section className={styles.card} aria-label={says.title}>
            {over && (
              <p role="status">{says.turn.says(changes(lines.length), lines.length === 1)}</p>
            )}
            {(!over || shown) && (
              <ul>
                {(shown ? lines : lines.slice(-3)).map((step) => (
                  <li key={step.ref}>
                    <span dir="auto">{upper(step.says)}</span>
                    <Button kind="quiet" onClick={() => draft.undo(step.ref)}>
                      {says.turn.one}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {over && left.length > 0 && (
              <p className={styles.left}>{says.turn.left(left.length)}</p>
            )}
            {over && (
              <div className={styles.acts}>
                <Button kind="main" onClick={end}>
                  {says.turn.keep}
                </Button>
                <Button onClick={takeAll}>
                  {lines.length === 1 ? says.turn.one : says.turn.all}
                </Button>
                {lines.length > 1 && (
                  <Button kind="quiet" aria-expanded={shown} onClick={() => setShown(!shown)}>
                    {shown ? says.turn.hide : says.turn.show}
                  </Button>
                )}
              </div>
            )}
          </section>
        ) : null}
      </div>
    </>
  );
}
