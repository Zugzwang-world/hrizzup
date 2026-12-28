'use client';

import { type ReactNode, useState } from 'react';
import { Tabs } from '@/components/ui/tabs.tsx';
import { says } from '@/content/words/studio.ts';
import { useWide } from '../use-wide.ts';

type Size = 'phone' | 'laptop';
/** How wide a page is drawn before it is made small. */
const DRAWN = { phone: 390, laptop: 1280 } as const;
/** How they looked at the last page: the next one is shown the same way. */
let last: Size = 'laptop';

/** A page as others see it on a phone or on a laptop. On a wide window either can be looked at; on a phone it is a phone's. */
export function useSize(): { size: Size; at: number; choose: ReactNode } {
  const isWide = useWide();
  const [size, setSize] = useState<Size>(last);
  if (!isWide) return { size: 'phone', at: DRAWN.phone, choose: null };
  return {
    size,
    at: DRAWN[size],
    choose: (
      <Tabs
        label={says.views}
        value={size}
        onChange={(to) => {
          last = to as Size;
          setSize(last);
        }}
        items={[
          { id: 'phone', says: says.phone },
          { id: 'laptop', says: says.laptop },
        ]}
      />
    ),
  };
}
