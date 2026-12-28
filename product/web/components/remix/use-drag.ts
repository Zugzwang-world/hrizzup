import { type PointerEvent, useEffect, useRef } from 'react';
import type { Bit } from './bits.ts';

/** So far a pressed mouse moves before it carries something. */
const FAR = 6;
/** So long it hangs over a thing before the page shows what would come of it. */
const HANGS = 140;

/** So long the page takes to be itself again. */
const BACK = 50;

type Told = {
  start: (bit: Bit) => void;
  /** What it hangs over now, or nothing. */
  over: (bit: Bit, id: string | null) => void;
  /** Let go. `false` when nothing came of it: then it goes back to where it was. */
  drop: (bit: Bit, id: string | null) => boolean;
};

const thingAt = (x: number, y: number): HTMLElement | null =>
  document
    .elementFromPoint(x, y)
    ?.closest<HTMLElement>('.hz-sheet[data-mode="edit"] [data-thing]') ?? null;
const within = (box: DOMRect, x: number, y: number) =>
  x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;

/**
 * Carrying something over with a mouse or a pen. A finger scrolls the drawer instead, and taps: everything here can be done by
 * tapping, and by keys, too.
 *
 * What it hangs over stays that for as long as the pointer is where the thing was, although the page already shows what would
 * come of it and the thing may lie elsewhere there. So what is seen is what is kept.
 */
export function useDrag(told: Told) {
  const now = useRef(told);
  now.current = told;
  /** Lets go without anything coming of it. */
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), []);

  return (bit: Bit) => ({
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      cancel.current?.();
      const { currentTarget: from, pointerId } = event;
      const start = from.getBoundingClientRect();
      const [x0, y0] = [event.clientX, event.clientY];
      let carried: HTMLElement | null = null;
      let over: { id: string; box: DOMRect } | null = null;
      /** The page shows what would come of it, so nothing lies where it did. */
      let shown = false;
      let wait = 0;
      const look = (x: number, y: number) => {
        const thing = thingAt(x, y);
        const at = thing?.dataset.thing;
        if (!thing || !at) return;
        over = { id: at, box: thing.getBoundingClientRect() };
        wait = window.setTimeout(() => {
          shown = true;
          now.current.over(bit, at);
        }, HANGS);
      };
      const leave = () => {
        clearTimeout(wait);
        over = null;
        if (!shown) return;
        shown = false;
        now.current.over(bit, null);
      };
      const move = ({ clientX: x, clientY: y, pointerId: id }: globalThis.PointerEvent) => {
        if (id !== pointerId) return;
        if (!carried) {
          if (Math.hypot(x - x0, y - y0) < FAR) return;
          carried = carry(from, start);
          now.current.start(bit);
        }
        carried.style.translate = `${x - x0}px ${y - y0}px`;
        if (over && within(over.box, x, y)) return;
        const was = shown;
        leave();
        // the page as it is has to be back before anything on it is looked for
        if (was) wait = window.setTimeout(() => look(x, y), BACK);
        else look(x, y);
      };
      const stop = () => {
        clearTimeout(wait);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        window.removeEventListener('keydown', key, true);
        window.removeEventListener('scroll', leave, true);
        cancel.current = null;
      };
      const end = ({ type, pointerId: id }: globalThis.PointerEvent) => {
        if (id !== pointerId) return;
        stop();
        if (!carried) return;
        const done = type === 'pointerup' && now.current.drop(bit, over?.id ?? null);
        if (type !== 'pointerup') now.current.over(bit, null);
        if (done) carried.remove();
        else goBack(carried);
      };
      const key = (pressed: KeyboardEvent) => {
        if (pressed.key !== 'Escape' || !carried) return;
        // it closes nothing: it only lets go
        pressed.preventDefault();
        pressed.stopPropagation();
        stop();
        now.current.over(bit, null);
        goBack(carried);
      };
      cancel.current = () => {
        stop();
        if (!carried) return;
        carried.remove();
        now.current.over(bit, null);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
      window.addEventListener('keydown', key, true);
      window.addEventListener('scroll', leave, true);
    },
  });
}

/** What is seen under the pointer: a copy, since the drawer changes as soon as something is in somebody's hand. */
function carry(from: HTMLElement, { top, left }: DOMRect): HTMLElement {
  const one = from.cloneNode(true) as HTMLElement;
  one.setAttribute('aria-hidden', 'true');
  one.setAttribute('inert', '');
  one.dataset.carried = '';
  Object.assign(one.style, {
    position: 'fixed',
    zIndex: '90',
    top: `${top}px`,
    left: `${left}px`,
    width: 'max-content',
    maxWidth: '15rem',
    margin: '0',
    pointerEvents: 'none',
  });
  document.body.append(one);
  return one;
}

function goBack(node: HTMLElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    node.remove();
    return;
  }
  node.animate([{ translate: node.style.translate }, { translate: '0 0', opacity: 0.4 }], {
    duration: 220,
    easing: 'cubic-bezier(.2,.8,.3,1)',
  }).onfinish = () => node.remove();
}
