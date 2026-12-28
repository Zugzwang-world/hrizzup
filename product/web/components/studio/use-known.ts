import type { Page } from '@hrizzup/page';
import { useEffect, useState } from 'react';
import { fetchKnown } from './known.ts';

/** Draws again once the names of everything on the page are here. */
export function useKnown(page: Page): void {
  const [, again] = useState(0);
  const { things } = page;
  useEffect(() => {
    let over = false;
    void fetchKnown(things).then((came) => {
      if (came && !over) again((one) => one + 1);
    });
    return () => {
      over = true;
    };
  }, [things]);
}
