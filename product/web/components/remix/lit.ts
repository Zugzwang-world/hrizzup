import { useEffect, useRef } from 'react';

/** The page somebody works on, among all the small pictures of it. */
const SHEET = '.hz-sheet[data-mode="edit"]';

/**
 * While something is held, whatever on the page can take it has a line around it, and everything else steps back a little.
 * Set on the drawn page from outside: a page doesn't know that somebody holds something.
 */
export function useLit(takes: readonly string[] | null): void {
  useEffect(() => {
    const sheet = document.querySelector<HTMLElement>(SHEET);
    if (!sheet || !takes) return;
    const lit: HTMLElement[] = [];
    sheet.dataset.holding = '';
    for (const id of takes) {
      const node = sheet.querySelector<HTMLElement>(`[data-thing="${id}"]`);
      if (!node) continue;
      node.dataset.takes = '';
      lit.push(node);
    }
    return () => {
      delete sheet.dataset.holding;
      for (const node of lit) delete node.dataset.takes;
    };
  });
}

/** A tap on one of the things of the page, also on the one that is chosen already. */
export function useTapped(listening: boolean, tapped: (id: string) => void): void {
  const now = useRef(tapped);
  now.current = tapped;
  useEffect(() => {
    if (!listening) return;
    const click = ({ target }: MouseEvent) => {
      const thing = (target as Element | null)?.closest?.<HTMLElement>(`${SHEET} [data-thing]`);
      if (thing?.dataset.thing) now.current(thing.dataset.thing);
    };
    // first of all: a click may be stopped on its way
    document.addEventListener('click', click, true);
    return () => document.removeEventListener('click', click, true);
  }, [listening]);
}
