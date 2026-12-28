import type { Page } from '@hrizzup/page';
import { contrast, dress } from '@hrizzup/remix';

/**
 * The page with its colours as a visitor sees them at noon: how dark, loud or worn its owner turned it is in them. A dark page's paper
 * is a shade for small boxes; over a whole sheet it would look like ink that ran out, so there the ground takes its place.
 */
export function asSeen(page: Page): Page {
  const { ground, paper, ink, accent, second } = dress(page.look);
  const sheet = contrast('#ffffff', paper) > contrast('#000000', paper) ? ground : paper;
  return { ...page, look: { ...page.look, colours: [ground, sheet, ink, accent, second] } };
}
