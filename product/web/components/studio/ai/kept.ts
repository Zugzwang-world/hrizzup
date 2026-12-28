'use client';

import { useCallback, useState } from 'react';

/** A small choice that this browser remembers: which AI somebody uses, what they have done already. */
export function useKept(name: string): [string | null, (to: string | null) => void] {
  const [value, setValue] = useState<string | null>(() => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  });
  const keep = useCallback(
    (to: string | null) => {
      setValue(to);
      try {
        if (to === null) localStorage.removeItem(name);
        else localStorage.setItem(name, to);
      } catch {
        // Without storage it is asked again next time.
      }
    },
    [name],
  );
  return [value, keep];
}
