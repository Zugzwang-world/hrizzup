import type { Art } from '@hrizzup/letters';
import type { GroundName } from '@hrizzup/remix';

/**
 * Where each ground's picture lies, and how large one piece of it is on the screen, in CSS pixels. Only its address:
 * importing the pictures would bring a blurred copy of each along with it, in every page's code.
 */
export const GROUND_ART: Readonly<Record<GroundName, { src: string; size: number }>> = {
  fine: { src: new URL('./grounds/fine.webp', import.meta.url).href, size: 340 },
  speckled: { src: new URL('./grounds/speckled.webp', import.meta.url).href, size: 340 },
  laid: { src: new URL('./grounds/laid.webp', import.meta.url).href, size: 340 },
  creased: { src: new URL('./grounds/creased.webp', import.meta.url).href, size: 440 },
  crumpled: { src: new URL('./grounds/crumpled.webp', import.meta.url).href, size: 420 },
  card: { src: new URL('./grounds/card.webp', import.meta.url).href, size: 320 },
  linen: { src: new URL('./grounds/linen.webp', import.meta.url).href, size: 256 },
  sack: { src: new URL('./grounds/sack.webp', import.meta.url).href, size: 256 },
  gingham: { src: new URL('./grounds/gingham.webp', import.meta.url).href, size: 256 },
  damask: { src: new URL('./grounds/damask.webp', import.meta.url).href, size: 320 },
  tweed: { src: new URL('./grounds/tweed.webp', import.meta.url).href, size: 256 },
  leather: { src: new URL('./grounds/leather.webp', import.meta.url).href, size: 300 },
  boards: { src: new URL('./grounds/boards.webp', import.meta.url).href, size: 480 },
  oak: { src: new URL('./grounds/oak.webp', import.meta.url).href, size: 440 },
  shed: { src: new URL('./grounds/shed.webp', import.meta.url).href, size: 480 },
  plaster: { src: new URL('./grounds/plaster.webp', import.meta.url).href, size: 420 },
  brick: { src: new URL('./grounds/brick.webp', import.meta.url).href, size: 420 },
  cracked: { src: new URL('./grounds/cracked.webp', import.meta.url).href, size: 420 },
  concrete: { src: new URL('./grounds/concrete.webp', import.meta.url).href, size: 460 },
};

/** The pictures letters are made of. */
export const LETTER_ART: Art = {
  worn: new URL('./art/worn.webp', import.meta.url).href,
  glitter: new URL('./art/glitter.webp', import.meta.url).href,
  spark: new URL('./art/spark.webp', import.meta.url).href,
  papers: [
    GROUND_ART.creased.src,
    GROUND_ART.gingham.src,
    GROUND_ART.damask.src,
    GROUND_ART.oak.src,
    GROUND_ART.tweed.src,
  ],
};
