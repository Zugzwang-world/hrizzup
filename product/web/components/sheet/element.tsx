import type { Thing } from '@hrizzup/page';
import type { Drawn } from './types.ts';

/** An element of the library: its photograph at once, itself when it wakes. Lane C's `<Frame>` takes this place. */
export function Element({
  thing,
  still,
}: Drawn & { thing: Thing; still: string | undefined; fills: boolean }) {
  return (
    <div className="hz-element" data-element={thing.is}>
      {/* biome-ignore lint/performance/noImgElement: a photograph our own server took */}
      {still ? <img src={still} alt="" /> : <span className="hz-gone" />}
    </div>
  );
}
