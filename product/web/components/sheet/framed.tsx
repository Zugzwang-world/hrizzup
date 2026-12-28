'use client';

import { lazy } from 'react';
import type { FrameOfProps } from '@/components/frame/index.ts';

/**
 * The browser fetches the frame, its door and the shelf only once an element is there to run. Asked for from here and not from the
 * server's side, because whatever a page's server code can reach is sent with the page, used or not.
 */
const InFrame = lazy(() => import('./in-frame.tsx'));

export default function Framed(props: FrameOfProps) {
  return <InFrame {...props} />;
}
