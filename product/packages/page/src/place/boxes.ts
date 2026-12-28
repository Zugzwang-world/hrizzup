import { isObject, type JsonObject } from '../json.ts';
import { SHEET } from '../limits.ts';
import type { Box, Json } from '../types.ts';

/** How far a box may stand over the edge before it is pushed back: less than anybody sees, more than rounding leaves. */
const SLACK = 0.02;
const round = (n: number) => Math.round(n * 100) / 100;
const isBox = (box: Json | undefined): box is Box & { [key: string]: Json } =>
  isObject(box) && ['x', 'y', 'w', 'h', 'r'].every((key) => Number.isFinite(box[key]));

/** How wide a turned box is, from its leftmost corner to its rightmost. */
function reach(box: Pick<Box, 'w' | 'h' | 'r'>): number {
  const turn = (box.r * Math.PI) / 180;
  return Math.abs(box.w * Math.cos(turn)) + Math.abs(box.h * Math.sin(turn));
}

/** The box, pushed back so that no corner leaves the sheet sideways; the same box when it already lies inside. */
export function keepIn(box: Box, sheet: number): Box;
export function keepIn(box: Json, sheet: number): Json;
export function keepIn(box: Json, sheet: number): Json {
  if (!isBox(box)) return box;
  let { x, w, h } = box;
  if (reach(box) > sheet + SLACK) {
    const less = sheet / reach(box);
    w = Math.floor(w * less * 100) / 100;
    h = Math.floor(h * less * 100) / 100;
  }
  const half = reach({ w, h, r: box.r }) / 2;
  const middle = x + w / 2;
  if (middle - half < -SLACK) x = round(half - w / 2);
  else if (middle + half > sheet + SLACK) x = round(sheet - half - w / 2);
  return x === box.x && w === box.w && h === box.h ? box : { ...box, x, w, h };
}

/** Both of a thing's boxes, each inside its own sheet. */
export function keepBothIn<T extends Json | undefined>(at: T): T {
  if (!isObject(at)) return at;
  const out: JsonObject = { ...at };
  if (at.phone !== undefined) out.phone = keepIn(at.phone, SHEET.phone);
  if (at.wide !== undefined) out.wide = keepIn(at.wide, SHEET.wide);
  return out as T;
}

/** A question to ask of many points: whether they lie on this box, turned as it is. */
function onBox(box: Box): (x: number, y: number) => boolean {
  const turn = (-box.r * Math.PI) / 180;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  return (x, y) => {
    const dx = x - (box.x + box.w / 2);
    const dy = y - (box.y + box.h / 2);
    return Math.abs(dx * cos - dy * sin) <= box.w / 2 && Math.abs(dx * sin + dy * cos) <= box.h / 2;
  };
}

/** Whether a point lies on a box, turned as it is. */
export const isOn = (box: Box, x: number, y: number): boolean => onBox(box)(x, y);

/** Whether two boxes come near enough to touch, however they are turned. */
const isNear = (one: Box, other: Box): boolean =>
  Math.hypot(
    one.x + one.w / 2 - other.x - other.w / 2,
    one.y + one.h / 2 - other.y - other.h / 2,
  ) <=
  (Math.hypot(one.w, one.h) + Math.hypot(other.w, other.h)) / 2;

/** The share of a box, 0 to 1, that lies under any of the others. */
export function underShare(box: Box, over: readonly Box[]): number {
  const above = over.filter((one) => isNear(box, one)).map(onBox);
  if (above.length === 0) return 0;
  const steps = 24;
  const turn = (box.r * Math.PI) / 180;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  let under = 0;
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < steps; j++) {
      const dx = ((i + 0.5) / steps - 0.5) * box.w;
      const dy = ((j + 0.5) / steps - 0.5) * box.h;
      const x = box.x + box.w / 2 + dx * cos - dy * sin;
      const y = box.y + box.h / 2 + dx * sin + dy * cos;
      if (above.some((isOver) => isOver(x, y))) under++;
    }
  }
  return under / (steps * steps);
}
