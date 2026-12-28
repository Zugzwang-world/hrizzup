import type { Files } from '@hrizzup/page';
import type { CSSProperties } from 'react';
import { Picture } from '@/components/sheet/picture.tsx';
import css from './frame.module.css';
import type { Holds } from './look.ts';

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
