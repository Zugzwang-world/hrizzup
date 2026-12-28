import { pictures } from '@/examples/pictures.ts';
import type { Way } from './way.ts';
import { ways } from './ways.ts';

/** Every way of coming in, by its id. The plain one is `/start`, the others `/start/<id>`. */
export const allWays: readonly Way[] = ways({
  moth: pictures.inkMoth.url,
  snail: pictures.inkSnail.url,
  frog: pictures.inkFrog.url,
  cricket: pictures.inkCricket.url,
});
