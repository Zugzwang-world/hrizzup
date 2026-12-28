import type { Files, Page } from '@hrizzup/page';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { toast } from '@/components/ui/toast.ts';
import { OFFLINE } from '@/lib/studio/call.ts';
import type { Standing, Start } from './open.ts';
import { isTrial } from './try/ids.ts';
import { useKnown } from './use-known.ts';
import { useTouched } from './use-touched.ts';

/** The page that is open right now, on whichever screen. */
const standing = new Map<string, Standing>();

/** Takes a step back from a line that outlives the screen it was made on: "It's back", said on the publish screen, read in the studio. */
export const takeBack = (id: string, ref: string) => standing.get(id)?.undo(ref);

/** What a draft has to say itself: a change that couldn't be kept, a photo that didn't arrive. */
export function useNews(draft: Standing | null): void {
  useEffect(() => {
    if (!draft) return;
    const { id } = draft;
    standing.set(id, draft);
    return () => {
      if (standing.get(id) === draft) standing.delete(id);
    };
  }, [draft]);
  useEffect(
    () =>
      draft?.on((news) => {
        // Without a connection the line at the top says it already, for as long as it lasts.
        if (news.what !== 'says' || (news.says === OFFLINE.says && !navigator.onLine)) return;
        toast({ says: news.says, kind: 'wrong' });
      }),
    [draft],
  );
}

/**
 * Whether something waits in this browser that the server doesn't know: changes not sent yet, or a page to try things on, which only
 * lives here. It asks the draft's own box (`lib/studio/draft-box.ts`) without fetching all that writes to it.
 */
async function waits(id: string): Promise<boolean> {
  const done = <T>(asks: IDBRequest<T>) =>
    new Promise<T>((yes, no) => {
      asks.onsuccess = () => yes(asks.result);
      asks.onerror = () => no(asks.error);
    });
  try {
    if (localStorage.getItem(`hz-left ${id}`)) return true;
    if (!(await indexedDB.databases()).some((one) => one.name === 'hz-studio')) return false;
    const box = await done(indexedDB.open('hz-studio'));
    const from = box.transaction(['pages', 'steps']);
    const found = isTrial(id)
      ? await done(from.objectStore('pages').getKey(id))
      : await done(from.objectStore('steps').count());
    box.close();
    return Boolean(found);
  } catch {
    // A browser that doesn't say: better once too often than a change that isn't seen.
    return true;
  }
}

const nothing = () => () => {};

/**
 * The page as it is now, for the screens beside the studio. They show it as the server gave it, and what keeps a page up to date is
 * only fetched where changes may wait here, or once somebody touches the screen: most of the time there is nothing to keep.
 */
export function usePage(
  id: string,
  start: Start,
): {
  draft: Standing | null;
  /** The draft, opened now if it wasn't yet: for what changes the page. */
  opened: () => Promise<Standing>;
  page: Page;
  files: Files;
} {
  const [draft, setDraft] = useState<Standing | null>(null);
  const opens = useRef<(() => Promise<Standing>) | null>(null);
  useEffect(() => {
    let over = false;
    let opening: Promise<Standing> | undefined;
    const go = () => {
      opening ??= import('./open.ts')
        .then(({ open }) => open(id, start))
        .then((one) => {
          if (!over) setDraft(one);
          return one;
        });
      return opening;
    };
    opens.current = go;
    void waits(id).then((it) => (it && !over ? go() : undefined));
    return () => {
      over = true;
      setDraft(null);
      void opening?.then((one) => one.close());
    };
  }, [id, start]);
  useTouched(() => void opens.current?.());
  useNews(draft);
  const opened = useCallback(
    () => opens.current?.() ?? Promise.reject(new Error('This screen is closed')),
    [],
  );

  const listen = draft?.on ?? nothing;
  const page = useSyncExternalStore(
    listen,
    () => draft?.page ?? start.page,
    () => start.page,
  );
  const files = useSyncExternalStore(
    listen,
    () => draft?.files ?? start.files,
    () => start.files,
  );
  useKnown(page);
  return { draft, opened, page, files };
}
