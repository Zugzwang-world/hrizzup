'use client';

import { type FileFacts, isOwn, type Page } from '@hrizzup/page';
import { useMemo } from 'react';
import { Glimpse } from './glimpse.tsx';
import styles from './pictures.module.css';

/** One way for it to be: the page as it would be, and what of it is looked at. */
export type Drawn = {
  id: string;
  label: string;
  /** What has to be said about it before somebody takes it. */
  note?: string | undefined;
  /** The line for the history, once it is on the page. */
  says: string;
  page: Page;
  /** A thing, a band, or `page`. */
  about: string;
};
export type Drawing = {
  files: Readonly<Record<string, FileFacts>>;
  hour?: number | undefined;
  /** As on a laptop. */
  wide?: boolean;
  /** The further page that is open: what is shown of a whole page is this one. */
  room?: string | undefined;
  /** A photograph of an element, which stands in for it until it runs. */
  still?: ((key: string) => string | undefined) | undefined;
  /** What already stands in for the things on the page, by their ids. */
  stills?: Readonly<Record<string, string>> | undefined;
};

/** What stands in for every element of a page. */
export function stillsOf(page: Page, { still, stills }: Pick<Drawing, 'still' | 'stills'>) {
  const all: Record<string, string> = {};
  for (const { id, is } of page.things) {
    const one = isOwn(is) ? undefined : (stills?.[id] ?? still?.(is));
    if (one) all[id] = one;
  }
  return all;
}

/** Small living pictures with a few words under each. A tap puts one on the page. While they are thought of, their places wait. */
export function Pictures({
  all,
  kept,
  put,
  files,
  hour,
  wide = false,
  still,
  stills,
  room,
}: Drawing & {
  all: readonly (Drawn | undefined)[];
  kept: string | null;
  put: (one: Drawn) => void;
}) {
  const standing = useMemo(
    () => new Map(all.map((one) => [one?.id, one && stillsOf(one.page, { still, stills })])),
    [all, still, stills],
  );
  return (
    <ul className={styles.pictures} data-wide={wide || undefined}>
      {all.map((one, at) =>
        one ? (
          <li key={one.id}>
            <button type="button" aria-pressed={kept === one.id} onClick={() => put(one)}>
              <Glimpse
                page={one.page}
                about={one.about}
                files={files}
                wide={wide}
                hour={hour}
                room={room}
                stills={standing.get(one.id)}
              />
              <b>{one.label}</b>
              {one.note ? <small>{one.note}</small> : null}
            </button>
          </li>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: empty places
          <li key={at} aria-hidden="true">
            <span className={styles.wait} />
          </li>
        ),
      )}
    </ul>
  );
}
