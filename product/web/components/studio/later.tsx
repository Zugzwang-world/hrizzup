'use client';

import { lazy } from 'react';
import type { StudioProps } from './studio.tsx';

const Whole = lazy(() => import('./studio.tsx').then((it) => ({ default: it.Studio })));

/** The studio for a route that doesn't always show it: whoever begins a page there first doesn't fetch it. */
export function Studio(props: StudioProps) {
  return <Whole {...props} />;
}
