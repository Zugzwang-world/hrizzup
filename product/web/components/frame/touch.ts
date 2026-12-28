/**
 * Was there a touch in this very frame, just now? A page isn't told of touches inside a sealed frame, but it sees enough to tell a
 * person's touch in one element from what its code does by itself, or after a touch somewhere else:
 *
 * - the browser says whether anybody has touched the page, or anything in it, within the last seconds (`userActivation`);
 * - the focus goes from the page into the frame. Not every touch does that: not a second one in the same frame, and none in an
 *   element that handles dragging itself;
 * - the pointer comes over the frame. A mouse says so by a pointer event, and only hangs over it until the browser says there was a
 *   touch. For a finger browsers make up a mouse event after the tap, so that one is the touch.
 */

/** As long as browsers call a touch fresh. */
export const FRESH = 5000;
/** Two signs this close together are of one touch. */
const ONE = 300;

const touches = new WeakMap<Element, number>();
let watched: Window | undefined;
/** The last touch in the page itself, outside every frame. */
let outside = Number.NEGATIVE_INFINITY;
/** The last time the page heard the Tab key, which only moves on: it starts nothing by itself. */
let tabbed = Number.NEGATIVE_INFINITY;
/** The frame the pointer or the focus came into last; `null` when somebody is in the page itself. */
let within: Element | null = null;

const isFrame = (one: unknown): one is Element =>
  (one as Element | null)?.tagName?.toUpperCase() === 'IFRAME';

/** How long ago somebody touched this frame, as far as the page noticed. */
const since = (frame: Element) =>
  performance.now() - (touches.get(frame) ?? Number.NEGATIVE_INFINITY);

function touched(frame: Element) {
  if (since(frame) > ONE) touches.set(frame, performance.now());
}

/** Listens from now on. Called before the first frame is there, so that no touch is missed. */
export function watchTouches() {
  if (watched === window) return;
  watched = window;
  outside = Number.NEGATIVE_INFINITY;
  tabbed = Number.NEGATIVE_INFINITY;
  within = null;
  const hear = (sign: string, what: (event: Event) => void) =>
    window.addEventListener(sign, what, { capture: true, passive: true });

  // in the page itself: a key, a mouse button going down, a finger lifted (one that scrolled is taken away instead)
  const pressed = (event: Event) => {
    const mouse = (event as PointerEvent).pointerType === 'mouse';
    if (event.type === (mouse ? 'pointerup' : 'pointerdown')) return;
    if ((event as KeyboardEvent).key === 'Tab') tabbed = performance.now();
    else outside = performance.now();
  };
  for (const sign of ['pointerdown', 'pointerup', 'keydown']) hear(sign, pressed);

  hear('pointerover', ({ target }) => {
    within = isFrame(target) ? target : null;
  });
  hear('mouseover', ({ target }) => {
    if (!isFrame(target) || within === target) return;
    within = target;
    touched(target);
  });
  const entered = () => {
    const here = document.activeElement;
    if (!isFrame(here)) return false;
    within = here;
    if (performance.now() - tabbed > ONE) touched(here);
    return true;
  };
  window.addEventListener('blur', () => {
    // some browsers name the frame only a moment later
    if (!entered()) setTimeout(entered);
  });
}

/** The touch in this frame that is still fresh, named by its time, or `null`. The same touch always has the same name. */
export function touchIn(frame: Element): number | null {
  const now = performance.now();
  const { userActivation } = navigator as Navigator & { userActivation?: { isActive: boolean } };
  if (userActivation && !userActivation.isActive) return null;
  const last = touches.get(frame);
  if (last !== undefined && now - last < FRESH) return last;
  // Somebody is in this frame already: then the browser's word is enough, unless it may speak of a touch in the page itself. With
  // keys they go from one frame into the next and only the focus tells, while the pointer lies wherever it was left.
  const elsewhere = within !== null && since(within) < FRESH;
  const here = within === frame || (document.activeElement === frame && !elsewhere);
  if (!userActivation || !here || now - outside < FRESH) return null;
  touches.set(frame, now);
  return now;
}

/** The last touch in this frame, however long ago; `null` when there was none since it was made. */
export const lastTouchIn = (frame: Element): number | null =>
  touchIn(frame) ?? touches.get(frame) ?? null;
