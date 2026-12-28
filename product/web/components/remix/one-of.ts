import { type Page, same } from '@hrizzup/page';
import { stepsBetween } from '@hrizzup/remix';
import { useState } from 'react';
import type { Acts } from './dials.tsx';

/**
 * Several ways for the page to go on, of which one is on it at a time: a tap puts one there, the next tap another in its place,
 * never on top of it. `base` is the page they were thought of for. When the page changes in any other way, that is the new one.
 */
export function useOneOf(page: Page, step: Acts['step']) {
  const [base, setBase] = useState(page);
  const [kept, setKept] = useState<{ id: string | null; page: Page }>({ id: null, page });
  if (page !== base && !same(page, kept.page)) {
    setBase(page);
    setKept({ id: null, page });
  }
  return {
    base,
    kept: kept.id,
    put(id: string | null, to: Page, says: string) {
      const ops = stepsBetween(page, to);
      if (!ops.length) return;
      setKept({ id, page: to });
      step({ ops: [...ops], says });
    },
    /** What is on the page stays, and what comes next starts from there. */
    settle() {
      setBase(page);
      setKept({ id: null, page });
    },
  };
}
