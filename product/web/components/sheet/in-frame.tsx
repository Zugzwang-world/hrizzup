'use client';

import { useContext } from 'react';
import { FrameOf, type FrameOfProps, Frames } from '@/components/frame/index.ts';
import { AroundElements } from './around.ts';

/** One element in its frame. It comes only with a page that has an element on it. */
export default function InFrame(props: FrameOfProps) {
  const around = useContext(AroundElements);
  const frame = <FrameOf {...props} />;
  // Whoever shows a page to visitors has laid their own `Frames` round it already.
  return around ? <Frames {...around}>{frame}</Frames> : frame;
}
