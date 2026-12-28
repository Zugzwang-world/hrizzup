'use client';

import { type ElementRecord, isOwn, ownRecords, type Records } from '@hrizzup/page';
import { shelf as elements, withRecords } from '@/components/remix/shelf.ts';
import { type Added, addSteps } from '@/lib/studio/steps.ts';
import type { Store } from '@/lib/studio/store.ts';

const records: Readonly<Record<string, ElementRecord>> = ownRecords;
const shelf: Records = {
  // one that was put here before it got a new version is measured by its new one
  get: (is, ver) => (isOwn(is) ? records[is] : (elements.get(is, ver) ?? elements.get(is))),
};

/** Whatever could be the name of an element, in what is changed and in what a step back could bring again. */
const named = (what: unknown): string[] => [
  ...new Set(
    [...JSON.stringify(what).matchAll(/"([a-z]+\/[a-z0-9-]+)"/g)].map(([, name]) => name as string),
  ),
];

/** Puts changes on a page that is only to try things on, by the server's own rules. `kept`: the page and its history as they are. */
export async function addHere(
  store: Store,
  id: string,
  base: number,
  steps: readonly unknown[],
  kept: unknown,
): Promise<Added> {
  // What an element can hold stands in its record, which is fetched when it is first needed.
  await withRecords(named([steps, kept]));
  return addSteps(store, { secret: 'here', account: null }, id, base, steps, shelf);
}
