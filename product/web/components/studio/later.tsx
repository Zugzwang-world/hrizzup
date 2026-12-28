'use client';

import { lazy } from 'react';
import { patient } from './patient.ts';
import type { StudioProps } from './studio.tsx';

const Whole = lazy(() =>
  patient(() => import('./studio.tsx')).then((it) => ({ default: it.Studio })),
);

/** The studio for a route that doesn't always show it: whoever begins a page there first doesn't fetch it. */
export function Studio(props: StudioProps) {
  return <Whole {...props} />;
}
