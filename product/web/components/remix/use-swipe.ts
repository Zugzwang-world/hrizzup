import { type PointerEvent, useRef } from 'react';

/** So far something is pushed aside before it goes; before that it comes back. */
const FAR = 56;

/** Pushing something aside to either side, with a finger or a mouse. Up and down still scrolls. A button does the same. */
export function useSwipe(done: () => void) {
  const from = useRef<{ x: number; id: number } | null>(null);
  const move = (event: PointerEvent<HTMLElement>, x: number) => {
    event.currentTarget.style.setProperty('--aside', `${x}px`);
    event.currentTarget.toggleAttribute('data-held', x !== 0);
  };
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      from.current = { x: event.clientX, id: event.pointerId };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (from.current?.id !== event.pointerId) return;
      move(event, Math.round(event.clientX - from.current.x));
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      if (from.current?.id !== event.pointerId) return;
      const went = Math.abs(event.clientX - from.current.x);
      from.current = null;
      move(event, 0);
      if (went > FAR) done();
    },
    onPointerCancel(event: PointerEvent<HTMLElement>) {
      from.current = null;
      move(event, 0);
    },
  };
}
