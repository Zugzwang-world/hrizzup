import type { Band, Box, Thing } from '../types.ts';

/** A loose band's own sheet: this many units wide on a phone, and from 900 px on. */
export const PHONE = 390;
export const LAPTOP = 1280;

/** How much larger a phone's arrangement stands on a laptop until somebody arranges it there. */
const GROW = 2;

/** Where a thing lies on a laptop: its own place, or the phone's, larger and in the middle. */
export function wideBox(at: NonNullable<Thing['at']>): Box {
  if (at.wide) return at.wide;
  const { x, y, w, h, r } = at.phone;
  const left = (LAPTOP - PHONE * GROW) / 2;
  return { x: left + x * GROW, y: y * GROW, w: w * GROW, h: h * GROW, r };
}

/** The upright box round a turned one: half its width and height. */
function reach(box: Box): { x: number; y: number } {
  const turn = (box.r * Math.PI) / 180;
  const c = Math.abs(Math.cos(turn));
  const s = Math.abs(Math.sin(turn));
  return { x: (box.w * c + box.h * s) / 2, y: (box.w * s + box.h * c) / 2 };
}

const round = (value: number) => Math.round(value * 10) / 10;

/** The box pushed back so that nothing of it, turned as it is, leaves the sheet at the sides or the top. */
export function keepIn(box: Box, wide: number): Box {
  const w = Math.min(Math.max(box.w, 24), wide);
  let sized: Box = { ...box, w, h: Math.max(box.h, 16) };
  let r = reach(sized);
  if (r.x * 2 > wide) {
    // A long thing turned: it is made smaller until its corners fit, never unturned.
    const by = wide / (r.x * 2);
    const middle = { x: sized.x + sized.w / 2, y: sized.y + sized.h / 2 };
    sized = { ...sized, w: sized.w * by, h: sized.h * by };
    sized = { ...sized, x: middle.x - sized.w / 2, y: middle.y - sized.h / 2 };
    r = reach(sized);
  }
  const middle = {
    x: Math.min(Math.max(sized.x + sized.w / 2, r.x), wide - r.x),
    y: Math.max(sized.y + sized.h / 2, r.y),
  };
  return {
    x: round(middle.x - sized.w / 2),
    y: round(middle.y - sized.h / 2),
    w: round(sized.w),
    h: round(sized.h),
    r: Math.round(sized.r * 10) / 10,
  };
}

/** How tall a loose band is on each sheet: at least what its things need, and what its owner gave it on a phone. */
export function tallOf(
  band: Pick<Band, 'tall'>,
  things: readonly Thing[],
): { phone: number; wide: number } {
  let phone = band.tall ?? 240;
  let wide = 320;
  for (const { at } of things) {
    if (!at) continue;
    const small = at.phone;
    const large = wideBox(at);
    phone = Math.max(phone, small.y + small.h / 2 + reach(small).y + 12);
    wide = Math.max(wide, large.y + large.h / 2 + reach(large).y + 24);
  }
  return { phone: Math.ceil(phone), wide: Math.ceil(wide) };
}
