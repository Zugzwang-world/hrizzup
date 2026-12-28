import {
  keepIn,
  LAPTOP,
  type Op,
  type Page,
  PHONE,
  type Thing,
  thingsOf,
  wideBox,
} from '@hrizzup/page';

/**
 * A loose part of the page: its things lie anywhere on a sheet of their own, 390 units wide on a phone and 1280 on a laptop. A finger
 * moves in pixels; what is kept is in the sheet's units, so it looks the same on every screen.
 */
type Box = NonNullable<Thing['at']>['phone'];

export type LooseSheet = { left: number; top: number; by: number; side: 'phone' | 'wide' };

/** The sheet of a loose part as it lies on the screen now. */
export function sheetOf(band: HTMLElement): LooseSheet | null {
  const lay = band.querySelector<HTMLElement>(':scope > .hz-lay');
  if (!lay) return null;
  const rect = lay.getBoundingClientRect();
  // The style sheet turns to the laptop's arrangement at the same width (56rem).
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const side = band.clientWidth >= 56 * rem ? 'wide' : 'phone';
  return {
    left: rect.left,
    top: rect.top,
    by: rect.width / (side === 'wide' ? LAPTOP : PHONE),
    side,
  };
}

export const boxOn = (thing: Thing, side: LooseSheet['side']): Box | undefined =>
  thing.at && (side === 'wide' ? wideBox(thing.at) : thing.at.phone);

const wideOf = (side: LooseSheet['side']) => (side === 'wide' ? LAPTOP : PHONE);

/** The steps that give a loose thing a new place, size or turn, and lay it on top. */
export function placeLoose(
  page: Page,
  thing: Thing,
  side: LooseSheet['side'],
  box: Box,
  says: string,
): { ops: Op[]; says: string } {
  if (!thing.at) return { ops: [], says: '' };
  const to = keepIn(box, wideOf(side));
  const ops: Op[] = [{ do: 'set', at: `things/${thing.id}/at/${side}`, to }];
  const last = thingsOf(page, thing.band).at(-1);
  if (last && last.id !== thing.id) {
    ops.push({ do: 'move', in: 'things', id: thing.id, after: last.id });
  }
  return { ops, says };
}

/** The place for something that comes into a loose part from outside, from where it was let go. */
export function comesDown(
  sheet: LooseSheet,
  rect: { left: number; top: number; width: number; height: number },
): NonNullable<Thing['at']> {
  const { by, side } = sheet;
  const most = wideOf(side) * 0.72;
  const w = Math.min(rect.width / by, most);
  const h = (rect.height / Math.max(rect.width, 1)) * w;
  const box = keepIn(
    { x: (rect.left - sheet.left) / by, y: (rect.top - sheet.top) / by, w, h, r: 0 },
    wideOf(side),
  );
  if (side === 'phone') return { phone: box };
  // Arranged on a laptop: the phone gets the same picture, half as large, as far as it fits.
  const left = (LAPTOP - PHONE * 2) / 2;
  const phone = keepIn(
    {
      x: (box.x - left) / 2,
      y: box.y / 2,
      w: Math.min(box.w / 2, PHONE * 0.9),
      h: box.h / 2,
      r: 0,
    },
    PHONE,
  );
  return { phone, wide: box };
}

/** Larger and turned about its own middle. Near to straight it is straight. */
export function grown(box: Box, by: number, turn: number, side: LooseSheet['side']): Box {
  const most = (wideOf(side) * 0.98) / box.w;
  const size = Math.min(Math.max(by, 40 / box.w), Math.max(most, 1));
  const [w, h] = [box.w * size, box.h * size];
  let r = ((((box.r + turn + 180) % 360) + 360) % 360) - 180;
  if (Math.abs(r) < 3) r = 0;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h, r };
}
