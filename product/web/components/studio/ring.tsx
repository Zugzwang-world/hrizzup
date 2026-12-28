'use client';

import { bandsOf, type Landing, type Thing } from '@hrizzup/page';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { IconButton } from '@/components/ui/button.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { forgetTip, knowsTip } from '@/components/ui/tips.ts';
import { says } from '@/content/words/studio.ts';
import { moveBand, takeBandOff } from './acts.ts';
import { byFinger } from './by-finger.ts';
import { roomOf } from './clear.ts';
import { goesOn, useDesk } from './desk.ts';
import { grip } from './grip.ts';
import type { Pinched } from './hand.ts';
import { patient } from './patient.ts';
import { SLIDE } from './slide.ts';
import styles from './studio.module.css';
import { thingOf } from './thing.ts';
import type { Typing } from './typing.ts';
import { useWide } from './use-wide.ts';

/** Only where there are columns to pull it over. */
const Edge = lazy(() => patient(() => import('./edge.tsx')).then((one) => ({ default: one.Edge })));

/** Between its few words and what is chosen, or the edge of the screen. */
const AIR = 16;
const EDGE = 8;
/** How far up from the lower edge a message for a moment reaches. */
const MESSAGE = 96;
/** The round plus between two parts stands at the page's right edge. */
const PLUS = 44;

/**
 * What is chosen has a thin double line round it, light and dark, so it shows on any ground, and a few words under it. It lies over
 * the page and is measured from it: the page itself knows nothing of being chosen.
 */
export function Ring({
  stage,
  typing,
}: {
  stage: React.RefObject<HTMLDivElement | null>;
  typing: React.RefObject<Typing | null>;
}) {
  const desk = useDesk();
  const { chosen, page, open, setOpen, step, choose } = desk;
  const ring = useRef<HTMLDivElement>(null);
  const seams = useRef<HTMLDivElement>(null);
  const thing = chosen?.sort === 'thing' ? thingOf(page, chosen.id) : undefined;
  const band = chosen?.sort === 'band' ? chosen.id : thing?.band;
  const way = page.bands.find((one) => one.id === band)?.way;
  const inColumns = way === 'side' || way === 'grid';
  const wide = useWide();
  const loose = Boolean(thing?.at) && way === 'free';

  useLayoutEffect(() => {
    const root = stage.current;
    const node = ring.current;
    if (!root || !node || !chosen) return;
    let over = false;
    const said = document.documentElement.style;
    // How much room its few words take, with some air: a first visit has a line under them.
    const words = node.querySelector<HTMLElement>('[data-words]');
    const room = (words?.offsetHeight ?? 50) + AIR;
    node.style.setProperty('--words', `${room - 4}px`);
    const lay = () => {
      if (over) return;
      // Something still slides to its place: it is measured when it stands there.
      const slides = root
        .getAnimations({ subtree: true })
        .filter((one) => one.id === SLIDE && one.playState === 'running');
      if (slides.length > 0) {
        void Promise.allSettled(slides.map((one) => one.finished)).then(lay);
        return;
      }
      const zero = root.getBoundingClientRect();
      const put = (one: HTMLElement | null, css: string) => {
        const found = one && root.querySelector(css);
        if (!one || !found) return;
        const rect = found.getBoundingClientRect();
        // By `left` and `top`, not by a transform: what sticks to the screen's edge inside of it is worked out without transforms.
        one.style.left = `${rect.left - zero.left}px`;
        one.style.top = `${rect.top - zero.top}px`;
        one.style.width = `${rect.width}px`;
        one.style.height = `${rect.height}px`;
        one.toggleAttribute('data-top', rect.top - zero.top < 8);
        if (one !== node || !(found instanceof HTMLElement)) return;
        const turn = loose ? getComputedStyle(found.closest('.hz-cell') ?? found).rotate : 'none';
        one.style.setProperty('--own-w', `${found.offsetWidth}px`);
        one.style.setProperty('--own-h', `${found.offsetHeight}px`);
        one.style.setProperty('--own-r', turn === 'none' ? '0deg' : turn);
      };
      put(node, `[data-${chosen.sort}="${chosen.id}"]`);
      put(seams.current, `[data-band="${band}"]`);
      const rect = node.getBoundingClientRect();
      const others = [
        ...root.querySelectorAll(`[data-thing]:not([data-thing="${chosen.id}"])`),
      ].map((one) => one.getBoundingClientRect());
      const covers = (from: number) =>
        others.some((one) => one.height > 0 && one.top < from + room && one.bottom > from);
      freer = chosen.sort === 'thing' && covers(rect.bottom) && !covers(rect.top - room);
      side();
    };
    let freer = false;
    // Its few words stand under it; above it where there is no room below, or where they would hide something that nothing hides above.
    const side = () => {
      const rect = node.getBoundingClientRect();
      const { bar, floor } = roomOf();
      node.toggleAttribute(
        'data-above',
        (freer || rect.bottom + room > floor) && rect.top - room > bar,
      );
      if (!words) return;
      // In the middle under the thing, but never off the screen, and beside the round plus where there is room for both.
      const wide = words.offsetWidth;
      const left = rect.left + (rect.width - wide) / 2;
      const most = window.innerWidth - wide - EDGE;
      const free = most - PLUS >= EDGE ? most - PLUS : most;
      words.style.translate = `${Math.max(Math.min(left, free), EDGE) - left}px 0`;
      // What is said for a moment comes up at the lower edge: above these words when they stand there.
      const at = words.getBoundingClientRect();
      const isLow = at.top < floor && at.bottom > floor - MESSAGE;
      if (isLow) said.setProperty('--toast-up', `${window.innerHeight - at.top - EDGE}px`);
      else said.removeProperty('--toast-up');
    };
    lay();
    window.addEventListener('scroll', side, { passive: true });
    // Pictures arrive, words grow, the window turns: the line goes along.
    const watch = new ResizeObserver(lay);
    watch.observe(root);
    const found = root.querySelector(`[data-${chosen.sort}="${chosen.id}"]`);
    if (found) watch.observe(found);
    return () => {
      over = true;
      watch.disconnect();
      window.removeEventListener('scroll', side);
      said.removeProperty('--toast-up');
    };
  });

  const line = useFirstLine(thing, desk.trying);

  // Its words go while a drawer is about this. When they are back, whoever works with keys goes on where they were.
  const hides = open?.what === 'change' || goesOn(open?.what);
  const id = chosen?.id;
  const from = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (hides) {
      from.current = id;
      return;
    }
    const was = from.current;
    from.current = undefined;
    if (!was || was !== id) return;
    const later = requestAnimationFrame(() => {
      if (document.activeElement === document.body)
        ring.current
          ?.querySelector<HTMLElement>('[role="toolbar"] button')
          ?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(later);
  }, [hides, id]);

  if (!chosen) return null;
  const bands = bandsOf(page, desk.room);
  const at = bands.findIndex((one) => one.id === band);
  const add = (where: Landing) => setOpen({ what: 'add', at: where });

  return (
    <>
      <div ref={seams} className={styles.seams} data-own="" data-aside="ring">
        <button
          type="button"
          className={styles.seam}
          aria-label={says.seam}
          title={says.seam}
          onClick={() => add({ below: bands[at - 1]?.id ?? null, room: desk.room })}
        >
          <Icon name="add" size={18} />
        </button>
        <button
          type="button"
          className={styles.seam}
          aria-label={says.seam}
          title={says.seam}
          onClick={() => add({ below: band ?? null, room: desk.room })}
        >
          <Icon name="add" size={18} />
        </button>
      </div>
      <div
        ref={ring}
        className={styles.ring}
        data-aside="ring"
        data-sort={chosen.sort}
        data-loose={loose ? '' : undefined}
      >
        {loose && <Grips key={chosen.id} id={chosen.id} />}
        {wide && !desk.trying && thing && inColumns && (
          <Suspense>
            <Edge key={thing.id} thing={thing} />
          </Suspense>
        )}
        {hides ? null : desk.trying ? (
          <div className={styles.words} data-own="" data-words="">
            <button type="button" onClick={() => desk.setTrying(false)}>
              {says.tried}
            </button>
          </div>
        ) : chosen.sort === 'thing' ? (
          <div className={styles.words} data-own="" data-words="">
            <div role="toolbar" aria-label={says.change}>
              <button
                type="button"
                onClick={() => {
                  typing.current?.end(true);
                  setOpen({ what: 'change' });
                }}
              >
                {says.change}
              </button>
              <button type="button" onClick={() => setOpen({ what: 'four' })}>
                {says.four}
              </button>
              {thing && !thing.is.startsWith('own/') && (
                <button
                  type="button"
                  onClick={() => {
                    forgetTip('try');
                    desk.setTrying(true);
                  }}
                >
                  {says.tryIt}
                </button>
              )}
              <button type="button" onClick={() => setOpen({ what: 'more' })}>
                {says.more}
              </button>
            </div>
            {line && <p>{line}</p>}
          </div>
        ) : (
          <div className={styles.words} data-own="" data-words="">
            <div role="toolbar" aria-label={says.band.title}>
              <button type="button" onClick={() => setOpen({ what: 'change' })}>
                {says.change}
              </button>
              <IconButton
                label={says.band.up}
                icon={<Icon name="up" size={20} />}
                disabled={at <= 0}
                onClick={() => step(moveBand(page, chosen.id, -1), { glide: true })}
              />
              <IconButton
                label={says.band.down}
                icon={<Icon name="down" size={20} />}
                disabled={at === bands.length - 1}
                onClick={() => step(moveBand(page, chosen.id, 1), { glide: true })}
              />
              <button
                type="button"
                onClick={() => {
                  choose(null);
                  step(takeBandOff(page, chosen.id), { glide: true, undo: says.offed });
                }}
              >
                {says.off}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/** Whoever only passes by has not read it. */
const READ = 1500;

/**
 * What a first visit is told about what is chosen: that an element can be woken, and later, with the next thing, that things are moved
 * by holding them. One line at a time, and each only once.
 */
function useFirstLine(thing: Thing | undefined, trying: boolean): string | undefined {
  const id = thing?.id;
  const wakes = Boolean(thing) && !thing?.is.startsWith('own/');
  // biome-ignore lint/correctness/useExhaustiveDependencies: it is chosen anew with every thing, and after the element was tried.
  const tip = useMemo(
    () => (id ? [wakes ? 'try' : '', 'move'].find((one) => one && !knowsTip(one)) : undefined),
    [id, wakes, trying],
  );
  useEffect(() => {
    if (!tip || trying) return;
    const since = Date.now();
    return () => {
      if (Date.now() - since > READ) forgetTip(tip);
    };
  }, [tip, trying]);
  if (!tip) return undefined;
  if (tip === 'try') return says.first.wakes;
  return byFinger() ? says.first.hold : says.first.drag;
}

/** A mouse has one finger: it pulls the corner to make a loose thing larger, and the arm above to turn it. */
function Grips({ id }: { id: string }) {
  const desk = useDesk();
  const live = useRef(desk);
  live.current = desk;
  const held = useRef<{
    on: Pinched;
    sort: 'corner' | 'arm';
    x: number;
    y: number;
    far: number;
    angle: number;
  } | null>(null);
  const at = (event: React.PointerEvent, x: number, y: number) => ({
    far: Math.max(Math.hypot(event.clientX - x, event.clientY - y), 1),
    angle: (Math.atan2(event.clientY - y, event.clientX - x) * 180) / Math.PI,
  });
  const down = (sort: 'corner' | 'arm') => (event: React.PointerEvent<HTMLButtonElement>) => {
    const rect = desk.sheet()?.querySelector(`[data-thing="${id}"]`)?.getBoundingClientRect();
    const on = rect && grip()?.pinch(live, id);
    if (!rect || !on) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const [x, y] = [rect.left + rect.width / 2, rect.top + rect.height / 2];
    held.current = { on, sort, x, y, ...at(event, x, y) };
  };
  const move = (event: React.PointerEvent) => {
    const one = held.current;
    if (!one) return;
    const now = at(event, one.x, one.y);
    if (one.sort === 'corner') one.on.move(now.far / one.far, 0);
    else one.on.move(1, now.angle - one.angle);
  };
  const end = (kept: boolean) => () => {
    if (kept) held.current?.on.drop();
    else held.current?.on.cancel();
    held.current = null;
  };
  const key = (sort: 'corner' | 'arm') => (event: React.KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    const on = by && !event.altKey ? grip()?.pinch(live, id) : null;
    if (!by || !on) return;
    event.preventDefault();
    on.move(sort === 'corner' ? 1 + by * 0.06 : 1, sort === 'arm' ? by * 5 : 0);
    on.drop();
  };
  return (
    <div className={styles.grips} data-own="">
      {(['corner', 'arm'] as const).map((sort) => (
        <button
          key={sort}
          type="button"
          className={styles.grip}
          data-corner={sort === 'corner' ? '' : undefined}
          data-arm={sort === 'arm' ? '' : undefined}
          aria-label={says.loose[sort]}
          title={says.loose[sort]}
          onPointerDown={down(sort)}
          onPointerMove={move}
          onPointerUp={end(true)}
          onPointerCancel={end(false)}
          onKeyDown={key(sort)}
        />
      ))}
    </div>
  );
}
