import type { Landing, Thing } from '@hrizzup/page';
import { flushSync } from 'react-dom';
import { forgetTip } from '@/components/ui/tips.ts';
import { says } from '@/content/words/studio.ts';
import { put, takeOff } from './acts.ts';
import { called } from './called.ts';
import { carry, measure, pulls } from './carry.ts';
import type { Desk } from './desk.ts';
import type { Lifted, Pinched, Target } from './hand.ts';
import { boxOn, comesDown, grown, placeLoose, sheetOf } from './loose.ts';
import { places, slide } from './slide.ts';
import { type Spot, spotAt } from './spots.ts';
import { thingOf } from './thing.ts';

/** What happens to the page between lifting a thing and letting it go, whichever part of the page it lies in. */
type Around = { live: { current: Desk }; line: HTMLElement; off: HTMLElement };

const bandNode = (desk: Desk, id: string) =>
  desk.sheet()?.querySelector<HTMLElement>(`[data-band="${id}"]`) ?? null;

export function lift(around: Around, target: Target, x: number, y: number): Lifted | null {
  const { live } = around;
  const desk = live.current;
  const id = target.thing?.dataset.thing;
  const thing = id ? thingOf(desk.page, id) : undefined;
  const band = desk.page.bands.find((one) => one.id === thing?.band);
  if (!target.thing || !thing) return null;
  // Whoever lifts something knows it.
  forgetTip('move');
  return band?.way === 'free'
    ? liftLoose(around, thing, target.thing, x, y)
    : liftAny(around, thing, target.thing, x, y);
}

/** From one place between others to another. */
function liftAny(
  { live, line, off }: Around,
  thing: Thing,
  node: HTMLElement,
  x: number,
  y: number,
): Lifted | null {
  const sheet = live.current.sheet();
  if (!sheet) return null;
  const before = places(sheet);
  const share = wordsWide(node);
  const held = carry({ sheet, node, room: live.current.room, x, y, line, off });
  return {
    move: held.move,
    cancel: held.stop,
    drop: () => {
      const { spot, off: away, box } = held.end();
      const desk = live.current;
      const now = thingOf(desk.page, thing.id);
      if (!now) return;
      if (away) {
        flushSync(() => {
          desk.choose(null);
          desk.step(takeOff(desk.page, thing.id), { undo: says.offed });
        });
        slide(sheet, before);
        return;
      }
      flushSync(() => {
        desk.choose({ sort: 'thing', id: thing.id });
        if (spot)
          desk.step(put(desk.page, landing(desk, now, spot.where, tight(box, share)), spot.where));
      });
      slide(sheet, before, { id: thing.id, box });
    },
  };
}

/** How much of its width a thing made only of words needs: a short title in a wide column is no wider than its letters. */
function wordsWide(node: HTMLElement): number {
  if (node.querySelector('img, svg, canvas, video, iframe, [role="img"]')) return 1;
  const rect = node.getBoundingClientRect();
  let [left, right] = [rect.right, rect.left];
  const words = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (words.nextNode()) {
    range.selectNodeContents(words.currentNode);
    const one = range.getBoundingClientRect();
    left = Math.min(left, one.left);
    right = Math.max(right, one.right);
  }
  return right > left ? Math.min(((right - left) * 1.04 + 4) / rect.width, 1) : 1;
}

const tight = (box: DOMRect, share: number) =>
  new DOMRect(box.x, box.y, box.width * share, box.height);

/** A thing that comes down on a loose part lies where it was let go. */
export function landing(desk: Desk, thing: Thing, where: Landing, rect: DOMRect): Thing {
  if (!('band' in where)) return thing;
  const band = desk.page.bands.find((one) => one.id === where.band);
  const node = band?.way === 'free' ? bandNode(desk, band.id) : null;
  const sheet = node && sheetOf(node);
  return sheet ? { ...thing, at: comesDown(sheet, rect) } : thing;
}

/** Inside a loose part the thing itself moves under the finger. Out of it, or down to the edge, it is carried like any other. */
function liftLoose(
  around: Around,
  thing: Thing,
  node: HTMLElement,
  x: number,
  y: number,
): Lifted | null {
  const { live, off } = around;
  const desk = live.current;
  const lies = bandNode(desk, thing.band);
  const cell = node.closest<HTMLElement>('.hz-cell');
  const sheet = lies && sheetOf(lies);
  const from = sheet && boxOn(thing, sheet.side);
  if (!lies || !cell || !sheet || !from) return null;
  const root = document.documentElement;
  const start = window.scrollY;
  const edges = lies.getBoundingClientRect();
  const low = window.innerHeight - off.offsetHeight;
  let [px, py] = [x, y];
  let carried: Lifted | null = null;
  let next = 0;

  const free = () => {
    cancelAnimationFrame(next);
    cell.style.removeProperty('translate');
    cell.style.removeProperty('z-index');
    if (!carried) delete root.dataset.holding;
  };
  const draw = () => {
    next = requestAnimationFrame(draw);
    const by = pulls(py, low - 96);
    if (by) window.scrollBy(0, by);
    const gone = window.scrollY - start;
    if (py < edges.top - gone - 40 || py > Math.min(edges.bottom - gone + 40, low)) {
      free();
      carried = liftAny(around, thing, node, x, y - gone);
      carried?.move(px, py, new Event('move'));
      return;
    }
    cell.style.translate = `${px - x}px ${py - y + gone}px`;
  };
  cell.style.zIndex = '5';
  root.dataset.holding = '';
  next = requestAnimationFrame(draw);
  return {
    move: (nx, ny, event) => {
      px = nx;
      py = ny;
      carried?.move(nx, ny, event);
    },
    cancel: () => {
      free();
      carried?.cancel();
    },
    drop: () => {
      if (carried) {
        carried.drop();
        return;
      }
      const gone = window.scrollY - start;
      const { page, choose, step } = live.current;
      const now = thingOf(page, thing.id);
      const moved = Math.hypot(px - x, py - y + gone) > 3;
      flushSync(() => {
        choose({ sort: 'thing', id: thing.id });
        if (now && moved) {
          const to = {
            ...from,
            x: from.x + (px - x) / sheet.by,
            y: from.y + (py - y + gone) / sheet.by,
            h: Math.max(from.h, cell.offsetHeight / sheet.by),
          };
          step(placeLoose(page, now, sheet.side, to, `Moved ${called(now)}`));
        }
      });
      free();
    },
  };
}

/** Two fingers, or the corner of what is chosen: larger, smaller, turned. Seen at once, kept when let go. */
export function pinch(live: { current: Desk }, id: string | undefined): Pinched | null {
  const desk = live.current;
  const thing = id ? thingOf(desk.page, id) : undefined;
  const band = desk.page.bands.find((one) => one.id === thing?.band);
  const lies = band?.way === 'free' ? bandNode(desk, band.id) : null;
  const sheet = lies && sheetOf(lies);
  const cell = lies?.querySelector(`[data-thing="${id}"]`)?.closest<HTMLElement>('.hz-cell');
  const box = thing && sheet && boxOn(thing, sheet.side);
  if (!thing || !sheet || !box || !cell) return null;
  const tall = cell.offsetHeight / sheet.by;
  const from = { ...box, h: tall };
  let now = from;
  desk.choose({ sort: 'thing', id: thing.id });
  const free = () => {
    cell.style.removeProperty('scale');
    cell.style.removeProperty('rotate');
    delete document.documentElement.dataset.holding;
  };
  document.documentElement.dataset.holding = 'turn';
  return {
    move: (by, turn) => {
      now = grown(from, by, turn, sheet.side);
      cell.style.scale = String(now.w / from.w);
      cell.style.rotate = `${now.r}deg`;
    },
    cancel: free,
    drop: () => {
      const { page, step } = live.current;
      const still = thingOf(page, thing.id);
      flushSync(() => {
        if (still && now !== from) {
          step(placeLoose(page, still, sheet.side, now, `Turned ${called(still)}`));
        }
      });
      free();
    },
  };
}

/** Where something from outside of the page comes down when it is let go here, and the line that shows it. */
export function spotFor(desk: Desk, x: number, y: number): Spot | null {
  const sheet = desk.sheet();
  if (!sheet) return null;
  return spotAt(measure(sheet), desk.room, x + window.scrollX, y + window.scrollY);
}
