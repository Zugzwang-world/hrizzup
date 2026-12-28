import type { Thing } from '@hrizzup/page';
import { lazy, Suspense } from 'react';
import type { Drawn } from './types.ts';

/** The frame and its door come only with a page that has an element on it. The server draws the photograph either way. */
const Framed = lazy(() => import('./framed.tsx'));
/** Where it never runs, not even those come. */
const Photograph = lazy(() => import('./photograph.tsx'));

type ElementProps = Pick<Drawn, 'page' | 'files' | 'mode' | 'awake'> & {
  thing: Thing;
  still: string | undefined;
  first: boolean;
  fills: boolean;
};

/** An element of the library: its photograph at once, itself, in its sealed frame, when it wakes. */
export function Element({ thing, page, files, mode, awake, still, first, fills }: ElementProps) {
  const One = mode === 'still' && !awake ? Photograph : Framed;
  return (
    <div className="hz-element" data-element={thing.is}>
      <Suspense fallback={<Before still={still} />}>
        <One {...{ thing, page, files, mode, awake, still, first, fills }} />
      </Suspense>
    </div>
  );
}

/** For the moment it takes to know what it is. */
function Before({ still }: { still: string | undefined }) {
  // biome-ignore lint/performance/noImgElement: a photograph our own server took
  return still ? <img src={still} alt="" /> : <span className="hz-gone" />;
}
