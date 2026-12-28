import type { Page } from '@hrizzup/page';
import { Sheet } from '@/components/sheet/index.tsx';
import type { Example } from '@/lib/brain/examples.ts';

/**
 * What a learnt way would say on invented pages, for the console: the page's name, the idea's line and why, and a small picture of the
 * page before and after, drawn by the site's own sheet. A plain internal tool: stock text, a thin line round each picture.
 */

/**
 * One page, drawn at the width of a small phone's page and shrunk to a still, and cut off below. Nothing in it can be pressed: it is
 * a picture. The frame never takes more than its place, so it can't push the page sideways, whatever the text size; where the text is
 * turned up to 200% on a small phone the frame is narrower than the page drawn in it, and the picture is cut off at its right edge too.
 */
function Still({ page, label }: { page: Page; label: string }) {
  return (
    <figure className="min-w-0">
      <figcaption className="text-sm text-muted">{label}</figcaption>
      <div
        className="mt-1 h-56 w-[14.4rem] max-w-full overflow-hidden rounded border border-line"
        aria-hidden="true"
        data-testid="brain-still"
        inert
      >
        <div className="w-[36rem] [zoom:0.4]">
          <Sheet page={page} files={{}} mode="still" later />
        </div>
      </div>
    </figure>
  );
}

export function Examples({ list, pictures }: { list: readonly Example[]; pictures: boolean }) {
  if (list.length === 0) return null;
  return (
    <div className="mt-3">
      <p className="text-sm font-medium">On pages we made up</p>
      <ul className="mt-2 grid gap-3" data-testid="brain-examples">
        {list.map(({ page, says, why, before, after }) => (
          <li key={`${page}${says}`} className="min-w-0 rounded border border-line p-3">
            <p className="text-sm text-muted break-words">{page}</p>
            <p className="break-words">{says}</p>
            <p className="text-sm break-words">Because: {why}</p>
            {pictures ? (
              <div className="mt-3 flex flex-wrap gap-3">
                <Still page={before} label="Before" />
                {after ? <Still page={after} label="After" /> : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
