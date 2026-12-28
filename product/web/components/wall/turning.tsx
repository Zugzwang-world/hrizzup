'use client';

import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { front } from '@/content/words/front.ts';
import styles from './wall.module.css';

/** How long a page stands before the next one comes. */
const STANDS = 9000;
/** When the pages that aren't shown yet are fetched. */
const OTHERS = 5000;

/**
 * The first screen: the words, and beside them one real page that gives way to the next every few seconds. A tap on a name picks a
 * page and stops the turning; it waits as long as a mouse or the keyboard rests on the names or on the page. It doesn't turn by itself
 * for somebody who asked for less movement, nor while nobody is looking.
 */
export function Turning({
  words,
  label,
  pages,
}: {
  words: ReactNode;
  label: string;
  pages: readonly { id: string; name: string; example: boolean; window: ReactNode }[];
}) {
  const [at, setAt] = useState(0);
  const [turning, setTurning] = useState(false);
  const [away, setAway] = useState(false);
  const [pointed, setPointed] = useState(false);
  const [focused, setFocused] = useState(false);
  // Only the first page comes with the front. The others wait until it has long been read, or until somebody asks for them.
  const [all, setAll] = useState(false);
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    if (pages.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver(([entry]) => setAway(!entry?.isIntersecting));
    if (box.current) seen.observe(box.current);
    setTurning(true);
    const rest = setTimeout(() => setAll(true), OTHERS);
    return () => {
      clearTimeout(rest);
      seen.disconnect();
    };
  }, [pages.length]);

  const goes = turning && !away && !pointed && !focused;
  const rests = {
    // A finger that has just scrolled past isn't resting on anything.
    onPointerEnter: ({ pointerType }: PointerEvent) => setPointed(pointerType === 'mouse'),
    onPointerLeave: () => setPointed(false),
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
  };
  useEffect(() => {
    if (!goes) return;
    const next = setInterval(() => {
      if (!document.hidden) setAt((at + 1) % pages.length);
    }, STANDS);
    return () => clearInterval(next);
  }, [goes, at, pages.length]);

  return (
    <section className={styles.first} ref={box}>
      <div className={styles.beside}>
        {words}
        {pages.length > 0 && (
          <fieldset className={styles.names} aria-label={label} {...rests}>
            {pages.map((page, index) => (
              <button
                key={page.id}
                type="button"
                aria-pressed={index === at}
                data-goes={(goes && index === at) || undefined}
                style={{ animationDuration: `${STANDS}ms` }}
                onClick={() => {
                  setAll(true);
                  setAt(index);
                  setTurning(false);
                }}
              >
                <span dir="auto">{page.name}</span>{' '}
                {page.example && <small className={styles.example}>{front.example}</small>}
              </button>
            ))}
          </fieldset>
        )}
      </div>
      <div className={styles.stage} {...rests}>
        {(all ? pages : pages.slice(0, 1)).map((page, index) => (
          <div key={page.id} className={styles.turn} data-shown={index === at || undefined}>
            {page.window}
          </div>
        ))}
      </div>
    </section>
  );
}
