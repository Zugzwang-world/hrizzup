'use client';

import { bandsOf } from '@hrizzup/page';
import { make, put } from '../acts.ts';
import { open, type Start } from '../open.ts';

/**
 * Whoever got a yes needs a place to stand: a page without "People I met" gets it at its end, as a step that can be taken back like
 * any other. Says whether it had to.
 */
export async function makeRoom(id: string, start: Start): Promise<boolean> {
  const draft = await open(id, start);
  const { page } = draft;
  if (page.things.some((thing) => thing.is === 'own/met')) {
    draft.close();
    return false;
  }
  const below = bandsOf(page).at(-1)?.id ?? null;
  const { ops } = put(page, make('own/met'), { below, room: '' });
  draft.do(ops, 'Made room for the people who said yes', { now: true });
  await draft.sync();
  draft.close();
  return true;
}
