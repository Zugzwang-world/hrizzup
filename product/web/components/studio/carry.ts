import { type Box, type MeasuredBand, type Spot, spotAt } from './spots.ts';

/**
 * One thing in the hand, from lifting to letting go. Everything is measured once at the lift. After that a picture costs one
 * `transform` on the thing, one on the line that shows where it will land, and some adding up: nothing on the page is touched, so
 * nothing is laid out again.
 *
 * What is lifted is a print of the thing. The thing itself stays faintly where it was until it lands: nothing shifts under the
 * finger, and letting go over its old place puts it back.
 */
export type Carried = {
  move: (x: number, y: number) => void;
  /** Where it would land now; `off` over the place that takes it off the page; null when it stays. */
  end: () => { spot: Spot | null; off: boolean; box: DOMRect; at: { x: number; y: number } };
  stop: () => void;
};

/** How near to the window's edge the page begins to move by itself, and how fast at most, in pixels per picture at 60. */
const EDGE = 96;
const FAST = 16;

/** How far the page goes by itself in one picture while a finger is near its upper or lower edge. */
export function pulls(y: number, low: number): number {
  const by = y < EDGE ? (y - EDGE) / EDGE : y > low ? (y - low) / EDGE : 0;
  return by * Math.abs(by) * FAST;
}

const all = <T extends Element = HTMLElement>(root: ParentNode, css: string) =>
  Array.from(root.querySelectorAll<T>(css));

/** The boxes of a sheet's bands and things in the document's own numbers, without the one in the hand. */
export function measure(sheet: HTMLElement, without?: string): MeasuredBand[] {
  const [sx, sy] = [window.scrollX, window.scrollY];
  const box = (node: Element): Box => {
    const rect = node.getBoundingClientRect();
    return { x: rect.left + sx, y: rect.top + sy, w: rect.width, h: rect.height };
  };
  return all(sheet, '[data-band]').map((node) => ({
    id: node.dataset.band as string,
    way: (/hz-way-(\w+)/.exec(node.className)?.[1] ?? 'one') as MeasuredBand['way'],
    box: box(node),
    things: all(node, '[data-thing]')
      .filter((thing) => thing.dataset.thing !== without)
      .map((thing) => ({ id: thing.dataset.thing as string, box: box(thing) })),
  }));
}

/** A print of a thing, with everything round it that decides how it looks, but none of its neighbours. */
function print(
  sheet: HTMLElement,
  node: HTMLElement,
): { hand: HTMLElement; moves: HTMLElement; copy: HTMLElement } {
  const band = node.closest<HTMLElement>('[data-band]');
  const hand = document.createElement('div');
  const outer = sheet.cloneNode(false) as HTMLElement;
  outer.removeAttribute('data-page');
  outer.classList.add('hz-hand-sheet');
  outer.style.width = `${sheet.clientWidth}px`;
  const lies = (band?.cloneNode(false) ?? document.createElement('div')) as HTMLElement;
  lies.className = 'hz-band hz-hand-band';
  lies.removeAttribute('data-band');
  if (band) lies.style.width = `${band.clientWidth}px`;
  const copy = node.cloneNode(true) as HTMLElement;
  copy.style.width = `${node.offsetWidth}px`;
  copy.style.height = `${node.offsetHeight}px`;
  // A frame would load again and a sound would play twice: a print needs neither.
  for (const dead of all(copy, 'iframe, audio, video')) dead.remove();
  for (const named of all(copy, '[data-thing], [data-item], [id]')) {
    named.removeAttribute('data-thing');
    named.removeAttribute('data-item');
    named.removeAttribute('id');
  }
  copy.removeAttribute('data-thing');
  copy.toggleAttribute('data-bare', !copy.querySelector('img, svg, canvas, video, [role="img"]'));
  hand.className = 'hz-hand';
  hand.setAttribute('aria-hidden', 'true');
  hand.inert = true;
  lies.append(copy);
  outer.append(lies);
  hand.append(outer);
  return { hand, moves: outer, copy };
}

export function carry({
  sheet,
  node,
  room,
  x,
  y,
  line,
  off,
}: {
  sheet: HTMLElement;
  node: HTMLElement;
  room: string;
  x: number;
  y: number;
  /** The one node that shows where it will land; it lies in the document, at its beginning. */
  line: HTMLElement;
  /** The place at the lower edge that takes it off the page. */
  off: HTMLElement;
}): Carried {
  const id = node.dataset.thing as string;
  // A turned thing's own box, not the larger one round it.
  const round = node.getBoundingClientRect();
  const turn = getComputedStyle(node.parentElement ?? node).rotate;
  const turned = turn !== 'none' && Number.parseFloat(turn) !== 0;
  const rect = turned
    ? new DOMRect(
        round.left + (round.width - node.offsetWidth) / 2,
        round.top + (round.height - node.offsetHeight) / 2,
        node.offsetWidth,
        node.offsetHeight,
      )
    : round;
  const bands = measure(sheet, id);
  const seen = window.innerHeight;
  const wide = window.innerWidth;
  const most = document.documentElement.scrollHeight - seen;
  const offAt = seen - off.offsetHeight;

  // Large things are held smaller, so that one sees where they go.
  const small = Math.min(1, (wide * 0.62) / rect.width, (seen * 0.36) / rect.height);
  const { hand, moves, copy } = print(sheet, node);
  copy.style.transformOrigin = `${x - rect.left}px ${y - rect.top}px`;
  if (turned) copy.style.rotate = turn;
  document.body.append(hand);
  node.dataset.lifted = '';
  document.documentElement.dataset.holding = '';
  // Two pictures later the smaller size is a change, and it glides there.
  copy.getBoundingClientRect();
  copy.style.scale = String(small);

  let [px, py] = [x, y];
  let moved = false;
  let spot: Spot | null = null;
  let over = false;
  let last = 0;
  let next = 0;
  let scroll = window.scrollY;
  const origin = line.offsetParent?.getBoundingClientRect();
  const zero = { x: (origin?.left ?? 0) + window.scrollX, y: (origin?.top ?? 0) + window.scrollY };

  const draw = (now: number) => {
    next = requestAnimationFrame(draw);
    const time = last ? Math.min((now - last) / 16.7, 3) : 1;
    last = now;
    moves.style.transform = `translate3d(${rect.left + px - x}px, ${rect.top + py - y}px, 0)`;
    if (!moved) return;

    const low = offAt - EDGE;
    const pull = py < EDGE ? (py - EDGE) / EDGE : py > low && py < offAt ? (py - low) / EDGE : 0;
    if (pull) {
      const to = Math.min(Math.max(scroll + pull * Math.abs(pull) * FAST * time, 0), most);
      if (to !== scroll) {
        scroll = to;
        window.scrollTo(0, scroll);
      }
    }

    const nowOff = py >= offAt;
    if (nowOff !== over) {
      over = nowOff;
      off.toggleAttribute('data-over', over);
      hand.toggleAttribute('data-off', over);
    }
    const own = py + scroll >= rect.top + home && py + scroll <= rect.bottom + home;
    const back = own && px >= rect.left && px <= rect.right;
    const found = over || back ? null : spotAt(bands, room, px + window.scrollX, py + scroll);
    if (same(found, spot)) return;
    spot = found;
    line.toggleAttribute('data-on', Boolean(spot));
    if (spot) {
      line.style.transform = `translate3d(${spot.line.x - zero.x}px, ${spot.line.y - zero.y}px, 0)`;
      line.style.width = `${spot.line.w}px`;
      line.style.height = `${spot.line.h}px`;
      line.toggleAttribute('data-whole', spot.line.h > 8 && spot.line.w > 8);
    }
  };
  const home = window.scrollY;
  next = requestAnimationFrame(draw);

  const clean = () => {
    cancelAnimationFrame(next);
    line.removeAttribute('data-on');
    off.removeAttribute('data-over');
    delete node.dataset.lifted;
    delete document.documentElement.dataset.holding;
    hand.remove();
  };
  return {
    move: (nx, ny) => {
      if (!moved && Math.hypot(nx - x, ny - y) > 8) moved = true;
      px = nx;
      py = ny;
    },
    end: () => {
      const box = copy.getBoundingClientRect();
      clean();
      return { spot, off: over, box, at: { x: px + window.scrollX, y: py + window.scrollY } };
    },
    stop: clean,
  };
}

const same = (a: Spot | null, b: Spot | null) =>
  a === b ||
  (a !== null &&
    b !== null &&
    a.line.x === b.line.x &&
    a.line.y === b.line.y &&
    a.line.w === b.line.w &&
    a.line.h === b.line.h);
