import { load } from '@hrizzup/shelf/load';
import { use } from 'react';
import type { FrameOfProps } from '@/components/frame/index.ts';
import { Standing } from '@/components/frame/still.tsx';

/** An element where it never runs, as in a small window onto a page: only its photograph, and no script comes for it. */
export default function Photograph({ thing, page, still, first, fills }: FrameOfProps) {
  const record = use(load(thing.is, thing.ver));
  return record ? <Standing {...{ record, page, still, first, fills }} /> : null;
}
