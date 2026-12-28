import { LIMITS, type Thing } from '@hrizzup/page';
import { says } from '@/content/words/studio.ts';
import { nudge, takeOff } from './acts.ts';
import type { Desk } from './desk.ts';
import { recordOf } from './records.ts';
import { sourceOf } from './source.ts';
import { thingOf } from './thing.ts';
import { type Typing, type } from './typing.ts';

/** Writes the words of a thing where they stand. False when what was tapped is no words. */
export function writeAt(
  desk: Desk,
  typing: { current: Typing | null },
  thing: Thing,
  field: HTMLElement,
  x?: number,
  y?: number,
): boolean {
  typing.current?.end(true);
  const name = field.dataset.field as string;
  const [side, key = ''] = name.split('/');
  const spec = side === 'fill' ? recordOf(thing)?.fill[key] : undefined;
  if (!spec || (spec.kind !== 'text' && spec.kind !== 'long_text')) return false;
  const { at } = sourceOf(desk.page, thing, name);
  const id = thing.id;
  desk.setOpen(null);
  typing.current = type(field, {
    lines: spec.kind === 'long_text',
    most: spec.max,
    x,
    y,
    onEnd: (text) => {
      typing.current = null;
      field.closest('[data-thing]')?.removeAttribute('data-writing');
      if (text !== null) {
        desk.step({ ops: [{ do: 'set', at, to: text }], says: `Wrote “${short(text)}”` });
        return;
      }
      // Something added and left empty again was never meant.
      const still = thingOf(desk.draft.page, id);
      if (still && !field.textContent?.trim() && isEmpty(still)) {
        desk.choose(null);
        desk.step(takeOff(desk.draft.page, id));
      }
    },
  });
  field.closest('[data-thing]')?.setAttribute('data-writing', '');
  return true;
}

/** What an element's frame can say about itself, and what is asked of it here (`components/frame`). */
export type Holds = { spot: (x: number, y: number) => Promise<{ at: string } | null> };

/** An element's words are no part of the page: it is asked what lies under the finger, and its drawer opens there. */
export async function openAt(
  live: { current: Desk },
  id: string,
  element: { node: Element; holds: Holds | undefined },
  x: number,
  y: number,
): Promise<void> {
  const { left, top } = element.node.getBoundingClientRect();
  const found = await element.holds?.spot(x - left, y - top).catch(() => null);
  const desk = live.current;
  // It can take a moment, and by then something else may be chosen.
  if (desk.chosen?.id !== id) return;
  desk.setOpen({ what: 'change', ...(found?.at ? { field: found.at } : {}) });
}

/** The page's own name and its one line, written where they stand like any other words. */
export function writeName(
  desk: Desk,
  typing: { current: Typing | null },
  field: HTMLElement,
  x: number,
  y: number,
): void {
  const at = field.dataset.field;
  if (at !== 'name' && at !== 'line') return;
  desk.setOpen(null);
  desk.choose(null);
  typing.current = type(field, {
    lines: false,
    most: LIMITS[at],
    x,
    y,
    onEnd: (text) => {
      typing.current = null;
      if (text) desk.step({ ops: [{ do: 'set', at, to: text }], says: `Wrote “${short(text)}”` });
      else if (text === '' && at === 'line' && desk.draft.page?.line) {
        desk.step({ ops: [{ do: 'cut', at }], says: says.wrote.noLine });
      }
    },
  });
}

const isEmpty = (thing: Thing) =>
  Object.values((thing.fill ?? {}) as object).every((value) => value === '' || value === undefined);

const short = (text: string) => {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > 40 ? `${line.slice(0, 39).trimEnd()}…` : line;
};

/** What a key does to the thing that is chosen: arrows move it, Delete takes it off, Enter writes its words. */
export function key(event: KeyboardEvent, desk: Desk, typing: { current: Typing | null }): void {
  const { chosen, page } = desk;
  if (!chosen || chosen.sort !== 'thing') return;
  const thing = thingOf(page, chosen.id);
  if (!thing) return;
  if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault();
    desk.choose(null);
    desk.step(takeOff(page, thing.id), { glide: true, undo: says.offed });
  } else if (event.key === 'Enter' && !(event.metaKey || event.ctrlKey)) {
    const field = desk
      .sheet()
      ?.querySelector<HTMLElement>(`[data-thing="${thing.id}"] [data-field]`);
    event.preventDefault();
    if (!field || !writeAt(desk, typing, thing, field)) desk.setOpen({ what: 'change' });
  } else if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
    event.preventDefault();
    const act = nudge(page, thing, event.key === 'ArrowUp' ? -1 : 1);
    desk.step(act, { glide: true });
  }
}
