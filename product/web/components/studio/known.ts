import type { ShelfLike } from '@hrizzup/brain';
import type { Thing } from '@hrizzup/page';
import type { Rec } from './records.ts';

/**
 * What the shelf says about the elements on this page: their names, their fields. One small file each, fetched once, so the studio
 * never carries the shelf.
 */
const held = new Map<string, Rec>();

type Kind = Pick<Thing, 'is' | 'ver'>;
const keyOf = ({ is, ver }: Kind) => `${is}@${ver}`;
const isOurs = ({ is }: Kind) => is.startsWith('own/');

export const knownOf = (thing: Kind): Rec | undefined => held.get(keyOf(thing));

/** Whether something came that wasn't known before. Without a connection nothing does, and the next one who asks tries again. */
export async function fetchKnown(things: readonly Kind[]): Promise<boolean> {
  const missing = new Map(
    things.filter((one) => !isOurs(one) && !knownOf(one)).map((one) => [keyOf(one), one]),
  );
  if (missing.size === 0) return false;
  const { load } = await import('@hrizzup/shelf/load');
  const came = await Promise.all(
    [...missing].map(async ([key, { is, ver }]) => {
      const record = await load(is, ver).catch(() => null);
      if (record) held.set(key, record as unknown as Rec);
      return record !== null;
    }),
  );
  return came.includes(true);
}

/**
 * The shelf as whoever thinks of ideas asks it: the short card of every element, and the whole record of those on this page. Without a
 * connection there may be none, and the ideas are then about the page alone.
 */
export async function shelfFor(things: readonly Kind[]): Promise<ShelfLike | undefined> {
  const { loadCards } = await import('@hrizzup/shelf/load');
  const [cards] = await Promise.all([loadCards().catch(() => undefined), fetchKnown(things)]);
  if (!cards) return undefined;
  return {
    cards,
    get: (is, ver) => {
      const version = ver ?? cards.find((card) => card.key === is)?.version;
      return version === undefined ? undefined : knownOf({ is, ver: version });
    },
  };
}
