import type { RecordLike, ShelfLike } from '../page.ts';
import records from './shelf.json' with { type: 'json' };

/** The shelf as it was on 28 December 2026: every element's name and what can be poured into it. */
const RECORDS = records as RecordLike[];

export const SHELF: ShelfLike = {
  cards: RECORDS,
  get: (is) => RECORDS.find((record) => record.key === is),
};
