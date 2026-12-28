'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Switch } from '@/components/ui/switch.tsx';
import { ideas } from '@/content/words/studio-ideas.ts';
import { keptOf } from './kept.ts';

const words = ideas.knows;

/** Whether Hrizzup may learn from how this page is put together, with one line on what that means. */
export function Learn({ id }: { id: string }) {
  const store = keptOf(id);
  const { learn } = useSyncExternalStore(store.listen, store.now, store.now);
  useEffect(() => void store.load(), [store]);
  return (
    <Switch
      label={words.learn}
      help={words.learnSays}
      checked={learn}
      onChange={(event) => store.learn(event.target.checked)}
    />
  );
}
