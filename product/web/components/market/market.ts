import 'server-only';
import { cardOf, near, order } from '@hrizzup/brain';
import { shelf } from '@hrizzup/shelf/all';
import { cache } from 'react';
import { getWall, type WallPage } from '@/components/wall/wall.ts';
import { lookFrom } from '@/examples/remixed.ts';
import {
  forTheBrain,
  hrefOf,
  sentence,
  type Ware,
  type Way,
  type WholeWare,
  wareOf,
} from './ware.ts';

const cards = shelf.cards.filter(({ waits }) => !waits).map((card) => cardOf(forTheBrain(card)));
const wares = new Map(
  shelf.cards.flatMap((card) => {
    const ware = wareOf(card);
    return ware ? [[card.key, ware]] : [];
  }),
);
const waresOf = (ids: readonly { id: string }[]) => ids.flatMap(({ id }) => wares.get(id) ?? []);

/** Everything on the shelves, in the brain's order: each next thing is the one that differs most from those before it. */
export const getMarket = cache(
  async (): Promise<Ware[]> => waresOf(order(cards.filter(({ id }) => wares.has(id)))),
);

export async function getWare(kind: string, slug: string): Promise<WholeWare | null> {
  const ware = [...wares.values()].find((one) => one.kind === kind && one.slug === slug);
  const record = ware?.is && shelf.get(ware.is.key, ware.is.version);
  if (!ware || !record) return null;
  return {
    ...ware,
    record,
    ideas: (record.ideas ?? []).slice(0, 4).map(sentence),
    from: [],
    became: [],
    ...(record.remix === 'look' ? { onlyLook: true as const } : {}),
  };
}

/** What goes well with one thing: near it in life and mood, but another sort of thing. */
export async function goesWith(ware: Ware, most = 6): Promise<Ware[]> {
  const mine = cards.find(({ id }) => id === ware.is?.key);
  if (!mine) return [];
  return waresOf(
    near(
      mine,
      cards.filter(({ id }) => wares.has(id)),
      most,
    ),
  );
}

/** Whole pages somebody lets others take the look of. Until the database has some, our example pages. */
export const getPages = cache(async (): Promise<WallPage[]> => {
  const { journey, here } = await getWall();
  return journey ? [...here, journey] : [...here];
});

const wayOf = ({ id, page, example }: WallPage): Way => ({
  name: page.name,
  href: hrefOf({ kind: 'page', slug: id }),
  colours: page.look.colours,
  example,
});

/** Where a page's look came from, step by step back to where it began, and what others made of it. The examples' until people have made some (`market.one`). */
export async function wayOfLook(id: string): Promise<{ from: Way[]; became: Way[] }> {
  const pages = await getPages();
  const page = (word: string) => pages.find((one) => one.id === word);
  const from: Way[] = [];
  const been = new Set([id]);
  for (let at = lookFrom[id]; at !== undefined && !been.has(at); at = lookFrom[at]) {
    been.add(at);
    const one = page(at);
    if (one) from.push(wayOf(one));
  }
  return { from, became: pages.filter((one) => lookFrom[one.id] === id).map(wayOf) };
}
