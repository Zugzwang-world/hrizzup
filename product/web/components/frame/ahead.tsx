import type { Files, Page } from '@hrizzup/page';
import type { ElementRecord } from '@hrizzup/shelf';
import type { CSSProperties } from 'react';
import { Picture } from '@/components/sheet/picture.tsx';
import css from './frame.module.css';
import { type Holds, holdsOf } from './look.ts';
import { readableOn } from './still.tsx';

type Props = {
  holds: Holds;
  files: Files | undefined;
  first?: boolean | undefined;
  style: CSSProperties;
};

/**
 * What stands on a page where a core element will be: its owner's own name, and their photographs in a row, or what is in it as a row
 * of plain backs of books. Never the example the element was photographed with. It is all there is where nothing wakes: on a small
 * picture of the page, and without scripts.
 */
export function Ahead({
  holds: { name, pictures, words },
  files = {},
  first = false,
  style,
}: Props) {
  const shown = pictures.flatMap((id) => files[id] ?? []);
  return (
    <div className={css.ahead} style={style}>
      {name ? (
        <p className={css.name} dir="auto">
          {name}
        </p>
      ) : null}
      {shown.length > 0 ? (
        <div className={css.row}>
          {shown.map((file, at) => (
            <Picture key={file.id} file={file} share={0.4} phone={0.8} first={first && at < 2} />
          ))}
        </div>
      ) : words.length > 0 ? (
        <ul className={css.backs}>
          {words.map((one) => (
            <li key={one} dir="auto">
              {one}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * What stands on somebody's page before their element is there. Nothing for a small element, whose photograph is of itself, and where
 * there is a photograph of this very thing. A core element's shows an invented owner's things: right in the marketplace, never here.
 */
export function aheadOf({
  record,
  page,
  fill,
  files,
  still,
  first,
}: {
  record: ElementRecord;
  page: Page;
  fill: { readonly [name: string]: unknown };
  files: Files | undefined;
  still: string | null | undefined;
  first: boolean | undefined;
}) {
  if (record.small || still) return undefined;
  const [ground, , ink] = page.look.colours;
  return (
    <Ahead
      holds={holdsOf(record, fill)}
      files={files}
      first={first}
      style={{ background: ground, color: readableOn(ground, ink) }}
    />
  );
}
