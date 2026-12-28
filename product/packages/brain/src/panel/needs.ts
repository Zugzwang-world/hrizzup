import type { PageLike } from '../page.ts';
import { type Found, type Seen, see } from '../see.ts';
import { SHELF } from './shelf.ts';

/**
 * What a visitor would miss on a panel page, told by the page itself and not by what an idea is called:
 * after any one of the first eight ideas is carried out, is it there now? A need is met by whatever
 * meets it, one of our written ideas or one of the learnt ones (CHARTER.md, 5.4).
 */
export type Need = (before: PageLike, after: PageLike) => boolean;

const looked = new WeakMap<PageLike, Seen>();
/** What the page shows, seen once for as long as the page lives. */
function seen(page: PageLike): Seen {
  const known = looked.get(page);
  if (known) return known;
  const made = see(page, SHELF);
  looked.set(page, made);
  return made;
}

const keyOf = ({ sort, id, called }: Found): string => `${sort}|${id}|${called}`;

/** Something the page knew and didn't show is on it now: its hours, a list, its song, where else to find it. */
const comesToShow =
  (sort: Found['sort']): Need =>
  (before, after) => {
    const hidden = new Set(
      seen(before)
        .found.filter((one) => one.sort === sort && one.traits.has('unseen'))
        .map(keyOf),
    );
    return seen(after).found.some(
      (one) => one.sort === sort && one.traits.has('shown') && hidden.has(keyOf(one)),
    );
  };

/** The first two parts of the front page, which is what somebody reads before they decide to go on. */
function atTheStart(page: PageLike): PageLike['things'] {
  const first = new Set(
    page.bands
      .filter((band) => band.room === '' && !band.hidden)
      .slice(0, 2)
      .map((band) => band.id),
  );
  return page.things.filter((thing) => !thing.hidden && first.has(thing.band));
}

/** More of this kind of thing stand in the first two parts than did. */
const moreAtTheStart =
  (is: string): Need =>
  (before, after) =>
    atTheStart(after).filter((thing) => thing.is === is).length >
    atTheStart(before).filter((thing) => thing.is === is).length;

/** A list the page didn't have is shown on it now. */
const newListShown: Need = (before, after) => {
  const had = new Set(before.lists.map((list) => list.id));
  return seen(after).found.some(
    (one) => one.sort === 'list' && one.traits.has('shown') && !had.has(one.id),
  );
};

export const NEEDS: Readonly<Record<string, Need>> = {
  'list-shown': comesToShow('list'),
  'hours-shown': comesToShow('hours'),
  'song-shown': comesToShow('song'),
  'links-shown': comesToShow('elsewhere'),
  'love-shown': comesToShow('love'),
  'come-alone': moreAtTheStart('own/words'),
  'what-we-need': newListShown,
  'gift-together': moreAtTheStart('own/picture'),
  'gift-first-noticed': moreAtTheStart('own/words'),
};
