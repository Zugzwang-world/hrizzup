/**
 * One line at the lower edge that says what just happened, with its one action ("Undo"). `toast(…)` can be called from anywhere in
 * the browser; `<Toasts />` (toasts.tsx), once in a route's layout, shows it. A new one takes the place of the last. This module has
 * no `'use client'`, so any file may import the function (lib/client-boundary.test.ts).
 */
export type Toast = {
  says: string;
  act?: { says: string; do: () => void };
  /** `wrong` stays until it is closed. */
  kind?: 'good' | 'wrong';
};

export type ShownToast = Toast & { n: number };

let shown: ShownToast | null = null;
let count = 0;
const listeners = new Set<() => void>();

const tell = () => {
  for (const listener of listeners) listener();
};

export function toast(one: Toast): void {
  count += 1;
  shown = { ...one, n: count };
  tell();
}

/** Takes the shown one away, or only the one with this number. */
export function closeToast(n?: number): void {
  if (!shown || (n !== undefined && shown.n !== n)) return;
  shown = null;
  tell();
}

export const toastStore = {
  now: () => shown,
  /** Nothing is shown in the page as the server sends it. */
  server: () => null,
  listen: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
