import type { ElementRecord, Files, Page, Thing } from '@hrizzup/page';
import { type Caller, call as realCall } from '@/lib/studio/call.ts';
import { pageOf, thingOf } from './yours.ts';

/** The page of their own somebody touched last. Null when they have none, or nobody answers. */
export async function myPage(
  call: Caller = realCall,
): Promise<{ page: Page; files: Files } | null> {
  const mine = await call('page.mine', {});
  const last = mine.ok && pageOf(mine.pages);
  if (!last) return null;
  const draft = await call('page.get', { id: last.id });
  return draft.ok ? { page: draft.page, files: draft.files } : null;
}

export type Filled = { page: Page; thing: Thing; files: Files };

/** An element as it would stand on that page: in its colours, with its words. */
export async function filled(
  record: ElementRecord,
  id: string,
  call: Caller = realCall,
): Promise<Filled | null> {
  const mine = await myPage(call);
  return mine && { ...mine, thing: thingOf(mine.page, record, id) };
}
