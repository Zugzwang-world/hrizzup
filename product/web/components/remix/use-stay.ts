import { type FocusEvent, useLayoutEffect, useRef } from 'react';

/**
 * What somebody just pressed often goes when it did its work. Then the heading of what came instead has the keyboard, not the top
 * of the page. For the section around it all; its `<h3>` takes `tabIndex={-1}`.
 */
export function useStay() {
  const section = useRef<HTMLElement>(null);
  const last = useRef<Element | null>(null);
  useLayoutEffect(() => {
    if (!last.current || last.current.isConnected) return;
    last.current = null;
    if (document.activeElement && document.activeElement !== document.body) return;
    section.current?.querySelector<HTMLElement>('h3[tabindex]')?.focus({ preventScroll: true });
  });
  return {
    ref: section,
    onFocusCapture: ({ target }: FocusEvent) => {
      last.current = target;
    },
  };
}
