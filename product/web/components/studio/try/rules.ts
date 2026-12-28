import { type ElementRecord, isOwn, ownRecords, type Records } from '@hrizzup/page';
import { type Added, addSteps } from '@/lib/studio/steps.ts';
import type { Store } from '@/lib/studio/store.ts';

const records: Readonly<Record<string, ElementRecord>> = ownRecords;
const shelf: Records = { get: (is) => (isOwn(is) ? records[is] : undefined) };

/** Puts changes on a page that is only to try things on, by the server's own rules. */
export const addHere = (
  store: Store,
  id: string,
  base: number,
  steps: readonly unknown[],
): Promise<Added> => addSteps(store, { secret: 'here', account: null }, id, base, steps, shelf);
