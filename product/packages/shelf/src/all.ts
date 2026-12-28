import { records } from './made/all.ts';
import cards from './made/cards.json' with { type: 'json' };
import { type Shelf, shelfOf } from './shelf.ts';
import type { Card, ElementRecord } from './types.ts';

/** Every element's record. For the server only: a browser asks for the few it needs (`@hrizzup/shelf/load`). */
export const shelf: Shelf = shelfOf(
  records as readonly ElementRecord[],
  cards as unknown as readonly Card[],
);
