'use client';

import { type ComponentProps, useEffect, useRef, useState } from 'react';

/** How far ahead of the screen a page is drawn, in screens. A quick thumb is one and a half ahead of what it sees. */
const AHEAD = '150% 0px';

/** Everybody waiting, and what to call when they come near. One watcher for the whole front. */
const waiting = new Map<Element, () => void>();
let watcher: IntersectionObserver | undefined;

function whenNear(box: Element, call: () => void) {
  watcher ??= new IntersectionObserver(
    (all) => {
      for (const { isIntersecting, target } of all) if (isIntersecting) waiting.get(target)?.();
    },
    { rootMargin: AHEAD },
  );
  const leave = () => {
    waiting.delete(box);
    watcher?.unobserve(box);
  };
  waiting.set(box, () => {
    leave();
    call();
  });
  // Nothing is drawn ahead while the front itself still loads: only once somebody scrolls.
  const watch = () => watcher?.observe(box);
  addEventListener('scroll', watch, { once: true, passive: true });
  return () => {
    removeEventListener('scroll', watch);
    leave();
  };
}

/** The glass before a page. A page below the first screen is drawn a little before somebody reaches it, and then stays drawn. */
export function Glass({ later = false, ...rest }: { later?: boolean } & ComponentProps<'div'>) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (later && box.current) return whenNear(box.current, () => setNear(true));
  }, [later]);
  return (
    <div {...rest} ref={box} data-later={(later && !near) || undefined} inert aria-hidden="true" />
  );
}
