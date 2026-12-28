import {
  type Band,
  bandsOf,
  type Json,
  type Landing,
  land,
  newId,
  type Op,
  type Page,
  type Thing,
  thingsOf,
} from '@hrizzup/page';
import { called } from './records.ts';

/** What the studio's words do to a page: each gives the steps and the line that stands in the history. Nothing here touches a screen. */
export type Act = { ops: Op[]; says: string };

const one = (value: unknown) => value as { id: string };

export const thingOf = (page: Page, id: string): Thing | undefined =>
  page.things.find((thing) => thing.id === id);

export function make(is: string, fill: Json = {}, look: Json = {}, ver = 1): Thing {
  return { id: newId('thing'), band: '', is, ver, fill, look };
}

export function put(page: Page, thing: Thing, where: Landing): Act {
  const isNew = !thingOf(page, thing.id);
  return {
    ops: land(page, thing, where, () => newId('band')),
    says: `${isNew ? 'Added' : 'Moved'} ${called(thing)}`,
  };
}

export function takeOff(page: Page, id: string): Act {
  const thing = thingOf(page, id);
  if (!thing) return { ops: [], says: '' };
  const ops: Op[] = [{ do: 'drop', in: 'things', id }];
  const band = page.bands.find((it) => it.id === thing.band);
  // A part of the page that nothing stands in any more goes with it, unless somebody gave it words of its own.
  if (band && !band.title && band.way !== 'free' && thingsOf(page, band.id).length === 1) {
    ops.push({ do: 'drop', in: 'bands', id: band.id });
  }
  return { ops, says: `Took off ${called(thing)}` };
}

export function hide(page: Page, id: string): Act {
  const thing = thingOf(page, id);
  if (!thing) return { ops: [], says: '' };
  const at = `things/${id}/hidden`;
  return thing.hidden
    ? { ops: [{ do: 'cut', at }], says: `Showed ${called(thing)} again` }
    : { ops: [{ do: 'set', at, to: true }], says: `Hid ${called(thing)}` };
}

export function copy(page: Page, id: string): Act & { id?: string } {
  const thing = thingOf(page, id);
  if (!thing) return { ops: [], says: '' };
  const { at, ...rest } = thing;
  const made: Thing = { ...rest, id: newId('thing') };
  if (at) {
    const lower = { ...at.phone, x: at.phone.x + 14, y: at.phone.y + 18 };
    made.at = at.wide
      ? { phone: lower, wide: { ...at.wide, x: at.wide.x + 24, y: at.wide.y + 28 } }
      : { phone: lower };
  }
  return {
    ops: [{ do: 'add', in: 'things', one: one(made), after: id }],
    says: `Copied ${called(thing)}`,
    id: made.id,
  };
}

/** In a loose part the last thing lies on top of the others. */
export function stack(page: Page, id: string, to: 'front' | 'behind'): Act {
  const thing = thingOf(page, id);
  if (!thing) return { ops: [], says: '' };
  const rest = thingsOf(page, thing.band).filter((one) => one.id !== id);
  const edge = to === 'front' ? rest.at(-1) : rest[0];
  if (!edge) return { ops: [], says: '' };
  // Behind the first of its part is after whatever stands before that one in the whole list.
  const all = page.things.filter((one) => one.id !== id);
  const after = to === 'front' ? edge.id : (all[all.indexOf(edge) - 1]?.id ?? null);
  return {
    ops: [{ do: 'move', in: 'things', id, after }],
    says: `${to === 'front' ? 'Brought' : 'Put'} ${called(thing)} ${to === 'front' ? 'forward' : 'behind'}`,
  };
}

export function toRoom(page: Page, id: string, room: string): Act {
  const thing = thingOf(page, id);
  if (!thing) return { ops: [], says: '' };
  const last = bandsOf(page, room).at(-1);
  const name = page.rooms.find((it) => it.id === room)?.name ?? 'the front page';
  return {
    ops: land(page, thing, { below: last?.id ?? null, room }, () => newId('band')),
    says: `Moved ${called(thing)} to ${name}`.slice(0, 80),
  };
}

/** Wider or narrower: how many columns it takes. */
export function span(page: Page, id: string, to: 1 | 2 | 3 | 4 | null): Act {
  const thing = thingOf(page, id);
  if (!thing) return { ops: [], says: '' };
  const at = `things/${id}/span`;
  return {
    ops: to === null ? (thing.span ? [{ do: 'cut', at }] : []) : [{ do: 'set', at, to }],
    says: `Changed how wide ${called(thing)} is`,
  };
}

/* Bands: parts of the page */

export function moveBand(page: Page, id: string, by: -1 | 1): Act {
  const band = page.bands.find((it) => it.id === id);
  if (!band) return { ops: [], says: '' };
  const all = bandsOf(page, band.room);
  const at = all.findIndex((it) => it.id === id);
  const to = at + by;
  if (to < 0 || to >= all.length) return { ops: [], says: '' };
  const rest = all.filter((it) => it.id !== id);
  return {
    ops: [{ do: 'move', in: 'bands', id, after: rest[to - 1]?.id ?? null }],
    says: by < 0 ? 'Moved a part up' : 'Moved a part down',
  };
}

export function takeBandOff(page: Page, id: string): Act {
  return {
    ops: [
      ...thingsOf(page, id).map((thing): Op => ({ do: 'drop', in: 'things', id: thing.id })),
      { do: 'drop', in: 'bands', id },
    ],
    says: 'Took a part off the page',
  };
}

export function copyBand(page: Page, id: string): Act & { id?: string } {
  const band = page.bands.find((it) => it.id === id);
  if (!band) return { ops: [], says: '' };
  const made = { ...band, id: newId('band') };
  const things = thingsOf(page, id).map((thing) => ({
    ...thing,
    id: newId('thing'),
    band: made.id,
  }));
  return {
    ops: [
      { do: 'add', in: 'bands', one: one(made), after: id },
      ...things.map((thing): Op => ({ do: 'add', in: 'things', one: one(thing) })),
    ],
    says: 'Copied a part of the page',
    id: made.id,
  };
}

/** Another way for a part to lie. Going loose, its things keep the places they have; `boxes` says where that is, in the band's units. */
export function lie(
  page: Page,
  id: string,
  way: Band['way'],
  boxes?: ReadonlyMap<string, NonNullable<Thing['at']>['phone']>,
): Act {
  const band = page.bands.find((it) => it.id === id);
  if (!band || band.way === way) return { ops: [], says: '' };
  const ops: Op[] = [{ do: 'set', at: `bands/${id}/way`, to: way }];
  if (band.wide && way !== 'side' && way !== 'grid')
    ops.push({ do: 'cut', at: `bands/${id}/wide` });
  for (const thing of thingsOf(page, id)) {
    const box = boxes?.get(thing.id);
    if (way === 'free' && box && !thing.at) {
      ops.push({ do: 'set', at: `things/${thing.id}/at`, to: { phone: box } });
    }
    if (band.way === 'free' && thing.at) ops.push({ do: 'cut', at: `things/${thing.id}/at` });
    if (thing.span && way !== 'side' && way !== 'grid' && way !== 'strip') {
      ops.push({ do: 'cut', at: `things/${thing.id}/span` });
    }
  }
  return { ops, says: 'Changed how a part lies' };
}

export function setBand<K extends keyof Band>(id: string, key: K, to: Band[K] | null): Act {
  const at = `bands/${id}/${key}`;
  return {
    ops: [to === null ? { do: 'cut', at } : { do: 'set', at, to: to as unknown as Json }],
    says:
      {
        air: 'Changed the room around a part',
        ground: 'Changed what a part stands on',
        title: 'Changed the words above a part',
        hidden: to ? 'Hid a part' : 'Showed a part again',
      }[key as string] ?? 'Changed a part of the page',
  };
}

/** One place up or down: inside its part of the page, then into the next one. */
export function nudge(page: Page, thing: Thing, by: -1 | 1): Act {
  const all = thingsOf(page, thing.band);
  const at = all.findIndex((one) => one.id === thing.id);
  const to = at + by;
  if (to >= 0 && to < all.length) {
    const rest = all.filter((one) => one.id !== thing.id);
    return put(page, thing, { band: thing.band, after: rest[to - 1]?.id ?? null });
  }
  const band = page.bands.find((one) => one.id === thing.band);
  const bands = bandsOf(page, band?.room ?? '');
  const next = bands[bands.findIndex((one) => one.id === thing.band) + by];
  if (!next) return { ops: [], says: '' };
  const last = thingsOf(page, next.id).at(-1);
  return put(page, thing, { band: next.id, after: by < 0 ? (last?.id ?? null) : null });
}
