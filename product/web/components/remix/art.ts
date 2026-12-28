import type { Art } from '@hrizzup/letters';
import type { GroundName } from '@hrizzup/remix';
import glitter from './art/glitter.webp';
import spark from './art/spark.webp';
import worn from './art/worn.webp';
import boards from './grounds/boards.webp';
import brick from './grounds/brick.webp';
import card from './grounds/card.webp';
import concrete from './grounds/concrete.webp';
import cracked from './grounds/cracked.webp';
import creased from './grounds/creased.webp';
import crumpled from './grounds/crumpled.webp';
import damask from './grounds/damask.webp';
import fine from './grounds/fine.webp';
import gingham from './grounds/gingham.webp';
import laid from './grounds/laid.webp';
import leather from './grounds/leather.webp';
import linen from './grounds/linen.webp';
import oak from './grounds/oak.webp';
import plaster from './grounds/plaster.webp';
import sack from './grounds/sack.webp';
import shed from './grounds/shed.webp';
import speckled from './grounds/speckled.webp';
import tweed from './grounds/tweed.webp';

/** Where each ground's picture lies, and how large one piece of it is on the screen, in CSS pixels. */
export const GROUND_ART: Readonly<Record<GroundName, { src: string; size: number }>> = {
  fine: { src: fine.src, size: 340 },
  speckled: { src: speckled.src, size: 340 },
  laid: { src: laid.src, size: 340 },
  creased: { src: creased.src, size: 440 },
  crumpled: { src: crumpled.src, size: 420 },
  card: { src: card.src, size: 320 },
  linen: { src: linen.src, size: 256 },
  sack: { src: sack.src, size: 256 },
  gingham: { src: gingham.src, size: 256 },
  damask: { src: damask.src, size: 320 },
  tweed: { src: tweed.src, size: 256 },
  leather: { src: leather.src, size: 300 },
  boards: { src: boards.src, size: 480 },
  oak: { src: oak.src, size: 440 },
  shed: { src: shed.src, size: 480 },
  plaster: { src: plaster.src, size: 420 },
  brick: { src: brick.src, size: 420 },
  cracked: { src: cracked.src, size: 420 },
  concrete: { src: concrete.src, size: 460 },
};

/** The pictures letters are made of. */
export const LETTER_ART: Art = {
  worn: worn.src,
  glitter: glitter.src,
  spark: spark.src,
  papers: [creased.src, gingham.src, damask.src, oak.src, tweed.src],
};
