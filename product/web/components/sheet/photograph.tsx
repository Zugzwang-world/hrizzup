import { isObject, resolve } from '@hrizzup/page';
import { load } from '@hrizzup/shelf/load';
import { use } from 'react';
import { aheadOf } from '@/components/frame/ahead.tsx';
import type { FrameOfProps } from '@/components/frame/index.ts';
import { Standing } from '@/components/frame/still.tsx';

/** An element where it never runs, as in a small window onto a page: only its photograph, and no script comes for it. */
export default function Photograph({ thing, page, files, still, first, fills }: FrameOfProps) {
  const record = use(load(thing.is, thing.ver));
  if (!record) return null;
  const filled = resolve(page, thing, record);
  const fill = isObject(filled) ? filled : {};
  const ahead = aheadOf({ record, page, fill, files, still, first });
  return <Standing {...{ record, page, still, first, fills, ahead }} />;
}
