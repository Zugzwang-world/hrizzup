import type { FieldLike, Json, ShelfLike, ThingLike } from './page.ts';
import { onShelf } from './pour.ts';
import type { Ask, Card } from './types.ts';

/**
 * The open places of an element: what it asks its owner and nobody has answered yet. Its record holds
 * the questions; our library adds what an answer tells.
 */
export type Spot = Ask & { at: string };

const TAKES: Readonly<Record<string, Ask['takes']>> = {
  text: 'line',
  long_text: 'words',
  file: 'picture',
  sound: 'sound',
  date: 'day',
  link: 'link',
};

const inside = (of: Json | undefined, name: string): Json | undefined =>
  of && typeof of === 'object' && !Array.isArray(of) ? of[name] : undefined;

function spotOf(at: string, field: FieldLike, now: Json | undefined, card: Card): Spot[] {
  const kind = field.kind === 'file' && field.of === 'sound' ? 'sound' : field.kind;
  const takes = TAKES[kind];
  if (!takes || !field.ask || field.from || (now !== undefined && now !== '')) return [];
  const known = card.opens.find((line) => line.startsWith(`${at}|`));
  const tells = known?.split('|')[1] ?? field.label ?? 'something of yours';
  return [{ at, ask: field.ask, takes, tells }];
}

export function spotsOf(thing: ThingLike, card: Card, shelf?: ShelfLike): Spot[] {
  const fill = onShelf(shelf, thing.is, thing.ver)?.fill;
  if (!fill || thing.is.startsWith('own/')) return [];
  return Object.entries(fill).flatMap(([name, field]) => {
    const now = inside(thing.fill, name);
    if (field.kind !== 'group') return spotOf(name, field, now, card);
    return Object.entries(field.fields ?? {}).flatMap(([part, one]) =>
      spotOf(`${name}/${part}`, one, inside(now, part), card),
    );
  });
}
