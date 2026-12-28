import type { Band, Page, Thing } from '../types.ts';

/**
 * A room's bands from top to bottom, each with its things in the order they are read. In a 'free' band that is from top to bottom of
 * the phone's sheet; in every other band it is the page's own order. `''` is the front page. Hidden ones are still here: `shown`
 * takes them out of what others see.
 */
export function reading(page: Page, room = ''): { band: Band; things: Thing[] }[] {
  return page.bands
    .filter((band) => band.room === room)
    .map((band) => {
      const things = page.things.filter((thing) => thing.band === band.id);
      if (band.way === 'free') {
        const top = (thing: Thing) => thing.at?.phone.y ?? Number.POSITIVE_INFINITY;
        const left = (thing: Thing) => thing.at?.phone.x ?? 0;
        things.sort((a, b) => (top(a) === top(b) ? left(a) - left(b) : top(a) - top(b)));
      }
      return { band, things };
    });
}
