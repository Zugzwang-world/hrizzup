import type { Band, Page, Thing } from '../types.ts';

/** The bands of a room, in reading order. `''` is the front page. */
export const bandsOf = (page: Page, room = ''): Band[] =>
  page.bands.filter((band) => band.room === room);

/** The things of a band, in reading order. */
export const thingsOf = (page: Page, band: string): Thing[] =>
  page.things.filter((thing) => thing.band === band);

export const bandOf = (page: Page, thing: string): Band | undefined => {
  const at = page.things.find((one) => one.id === thing)?.band;
  return page.bands.find((band) => band.id === at);
};

/** Everything of a room as it is read, from top to bottom: what Tab follows, and what a machine reads. */
export const reading = (page: Page, room = ''): Thing[] =>
  bandsOf(page, room).flatMap((band) => thingsOf(page, band.id));

/** The things that stand right before and after one, over the edge of its band. */
export function near(page: Page, id: string): { before?: Thing; after?: Thing } {
  const band = bandOf(page, id);
  if (!band) return {};
  const all = reading(page, band.room);
  const at = all.findIndex((thing) => thing.id === id);
  const before = all[at - 1];
  const after = all[at + 1];
  return { ...(before ? { before } : {}), ...(after ? { after } : {}) };
}
