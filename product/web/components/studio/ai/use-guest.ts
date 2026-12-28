'use client';

import { useSyncExternalStore } from 'react';
import type { Draft } from '@/lib/studio/draft.ts';
import type { Guest } from '../calls.ts';

const nobody = () => undefined;

/** Somebody's own AI on this page: knocking, here or resting. */
export function useGuest(draft: Draft): Guest | undefined {
  return useSyncExternalStore(
    (changed) => draft.on(changed),
    () => draft.live.ai,
    nobody,
  );
}
