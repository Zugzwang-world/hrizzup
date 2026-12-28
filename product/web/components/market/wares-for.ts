import { cardOf, order } from '@hrizzup/brain';
import type { Page } from '@hrizzup/page';
import { loadCards } from '@hrizzup/shelf/load';
import { forTheBrain, type Ware, wareOf } from './ware.ts';

/** All elements, what goes with this page first. */
export async function waresFor(page: Page | undefined): Promise<Ware[]> {
  const all = await loadCards();
  const wares = new Map(all.map((card) => [card.key, wareOf(card)]));
  const cards = all.map((card) => cardOf(forTheBrain(card))).filter(({ id }) => wares.get(id));
  return order(cards, page).flatMap(({ id }) => wares.get(id) ?? []);
}
