import type { Thing } from '@hrizzup/page';
import { lazy, Suspense } from 'react';
import type { Drawn } from './types.ts';

/** The frame and its door come only with a page that has an element on it. The server draws the photograph either way. */
const FrameOf = lazy(async () => ({
  default: (await import('@/components/frame/index.ts')).FrameOf,
}));

type ElementProps = Pick<Drawn, 'page' | 'files' | 'mode' | 'awake'> & {
  thing: Thing;
  still: string | undefined;
  first: boolean;
  fills: boolean;
};

/** An element of the library: its photograph at once, itself, in its sealed frame, when it wakes. */
export function Element({ thing, page, files, mode, awake, still, first, fills }: ElementProps) {
  return (
    <div className="hz-element" data-element={thing.is}>
      <Suspense fallback={<Before still={still} />}>
        <FrameOf {...{ thing, page, files, mode, awake, still, first, fills }} />
      </Suspense>
    </div>
  );
}

/** For the moment it takes to know what it is. */
function Before({ still }: { still: string | undefined }) {
  // biome-ignore lint/performance/noImgElement: a photograph our own server took
  return still ? <img src={still} alt="" /> : <span className="hz-gone" />;
}
