'use client';

import type { Shelf } from '@hrizzup/remix';
import type { Card, ElementRecord } from '@hrizzup/shelf';
import { load, loadCards } from '@hrizzup/shelf/load';

/** The shelf in a browser: all its cards, and the records somebody has needed so far. */
const records = new Map<string, ElementRecord>();
let cards: readonly Card[] = [];

export const shelf: Shelf & { readonly cards: readonly Card[] } = {
  get: (key, version) => {
    const record = records.get(key);
    return version === undefined || record?.version === version ? record : undefined;
  },
  get cards() {
    return cards;
  },
};

export async function withCards(): Promise<typeof shelf> {
  cards = await loadCards();
  return shelf;
}

/** Fetches what isn't here yet. An element that can't be fetched is left out: nobody waits for it. */
export async function withRecords(keys: readonly string[]): Promise<typeof shelf> {
  await Promise.all(
    keys.map(async (key) => {
      if (records.has(key)) return;
      const record = await load(key).catch(() => null);
      if (record) records.set(key, record);
    }),
  );
  return shelf;
}
