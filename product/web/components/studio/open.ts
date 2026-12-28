'use client';

import type { Files, Page } from '@hrizzup/page';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { toast } from '@/components/ui/toast.ts';
import { type Draft, openDraft } from '@/lib/studio/draft.ts';
import type { Kept } from '@/lib/studio/draft-box.ts';
import { goOn } from './travel.ts';
import { isTrial } from './try/ids.ts';
import { useKnown } from './use-known.ts';

/** What the server hands a screen, so the page stands there at once. */
export type Start = Kept;

/** A draft once it is open: from then on there is always a page. */
export type Standing = Draft & { readonly page: Page };

/** Opens a page and says when it can be changed. */
export async function open(id: string, start: Start): Promise<Standing> {
  const draft = isTrial(id)
    ? await (await import('./try/here.ts')).openHere(id, start)
    : openDraft(id, { start });
  // Photos that were still on their way when this page was closed go on first: the changes that wait here may speak of them.
  draft.before(goOn(draft));
  await draft.ready;
  return draft as Standing;
}

/** The draft of a screen, as long as the screen stands. Null until it is open: changes made without a connection come in first. */
export function useDraft(id: string, start: Start): Standing | null {
  const [draft, setDraft] = useState<Standing | null>(null);
  useEffect(() => {
    let over = false;
    const opening = open(id, start);
    void opening.then((one) => (over ? one.close() : setDraft(one)));
    return () => {
      over = true;
      setDraft((one) => {
        one?.close();
        return null;
      });
    };
  }, [id, start]);
  // What the draft has to say itself: a change that couldn't be kept, a photo that didn't arrive.
  useEffect(
    () => draft?.on((news) => news.what === 'says' && toast({ says: news.says, kind: 'wrong' })),
    [draft],
  );
  return draft;
}

const nothing = () => () => {};

/** The page as it is now, for the screens beside the studio. */
export function usePage(
  id: string,
  start: Start,
): { draft: Standing | null; page: Page; files: Files } {
  const draft = useDraft(id, start);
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
  return { draft, page, files };
}
