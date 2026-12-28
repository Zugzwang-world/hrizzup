/**
 * The finger on the page: what is a tap, what is a hold, what is a swipe. A swipe always scrolls and never moves a thing.
 *
 * A browser takes a touch away as soon as it begins to scroll, so a thing is lifted by touch events whose `touchmove` may refuse the
 * scroll (WebKit asks for exactly this), and only after the finger has rested. A mouse lifts by pulling. Whatever opens by a long
 * press or a pull in a browser (its menu, its own dragging, selecting text) stays shut while somebody builds.
 */
export type Target = {
  /** The nearest thing and band under the finger; neither when it is on bare ground. */
  thing: HTMLElement | null;
  band: HTMLElement | null;
  field: HTMLElement | null;
  item: HTMLElement | null;
  /** One of the page's further pages, in its own row of names. */
  room: HTMLElement | null;
};

export type HandOn = {
  tap: (target: Target, x: number, y: number) => void;
  /** Whether this may be lifted; what comes back is called until the finger lets go. */
  lift: (target: Target, x: number, y: number) => Lifted | null;
  /** How long a finger must rest on it, in milliseconds. */
  rest: (target: Target) => number;
  /** Two fingers on it: grow and turn. Null when that means nothing here. */
  pinch: (target: Target) => Pinched | null;
  /** While words are typed, the hand leaves them alone. */
  busy: (node: Element) => boolean;
};
export type Pinched = {
  /** By how much larger, and by how many degrees turned, since the second finger came. */
  move: (by: number, turn: number) => void;
  drop: () => void;
  cancel: () => void;
};
export type Lifted = {
  move: (x: number, y: number, event: Event) => void;
  drop: () => void;
  cancel: () => void;
};

const SLIP = 9;
const PULL = 5;

export function targetOf(node: EventTarget | null): Target {
  const at = node instanceof Element ? node : null;
  return {
    thing: at?.closest<HTMLElement>('[data-thing]') ?? null,
    band: at?.closest<HTMLElement>('[data-band]') ?? null,
    field:
      at?.closest<HTMLElement>('[data-field]') ??
      // Drawn letters stand over the words they are made from.
      at?.closest('.hz-drawn')?.parentElement?.querySelector<HTMLElement>('[data-field]') ??
      null,
    item: at?.closest<HTMLElement>('[data-item]') ?? null,
    room: at?.closest<HTMLElement>('[data-room]') ?? null,
  };
}

/** Puts a hand on a page. Gives back what takes it off again. */
export function hand(root: HTMLElement, on: HandOn): () => void {
  let held: Lifted | null = null;
  let resting: ReturnType<typeof setTimeout> | undefined;
  let from: { x: number; y: number; target: Target } | null = null;
  /** The click that a browser still sends after something was carried. */
  let deaf = 0;

  let pinched: { on: Pinched; far: number; angle: number } | null = null;
  const two = (event: TouchEvent) => {
    const [a, b] = [event.touches[0], event.touches[1]];
    if (!a || !b) return null;
    const [dx, dy] = [b.clientX - a.clientX, b.clientY - a.clientY];
    return { far: Math.max(Math.hypot(dx, dy), 1), angle: (Math.atan2(dy, dx) * 180) / Math.PI };
  };

  const forget = () => {
    clearTimeout(resting);
    from = null;
  };
  const letGo = (how: 'drop' | 'cancel') => {
    forget();
    if (!held) return false;
    const was = held;
    held = null;
    deaf = performance.now() + 400;
    was[how]();
    return true;
  };

  const touchStart = (event: TouchEvent) => {
    if (event.touches.length > 1) {
      const target = from?.target ?? targetOf(event.target);
      letGo('cancel');
      const start = two(event);
      const found = event.touches.length === 2 && !pinched && start ? on.pinch(target) : null;
      if (found && start) pinched = { on: found, ...start };
      return;
    }
    const touch = event.touches[0];
    if (!touch || !(event.target instanceof Element) || on.busy(event.target)) return;
    const target = targetOf(event.target);
    from = { x: touch.clientX, y: touch.clientY, target };
    clearTimeout(resting);
    const wait = on.rest(target);
    if (!Number.isFinite(wait)) return;
    resting = setTimeout(() => {
      if (!from) return;
      held = on.lift(target, from.x, from.y);
      if (held) navigator.vibrate?.(8);
    }, wait);
  };
  const touchMove = (event: TouchEvent) => {
    const now = pinched && two(event);
    if (pinched && now) {
      if (event.cancelable) event.preventDefault();
      pinched.on.move(now.far / pinched.far, now.angle - pinched.angle);
      return;
    }
    const touch = event.touches[0];
    if (!touch) return;
    if (held) {
      if (event.cancelable) event.preventDefault();
      held.move(touch.clientX, touch.clientY, event);
    } else if (from && Math.hypot(touch.clientX - from.x, touch.clientY - from.y) > SLIP) forget();
  };
  const touchEnd = (event: TouchEvent) => {
    if (pinched) {
      const was = pinched;
      pinched = null;
      deaf = performance.now() + 400;
      was.on.drop();
      if (event.cancelable) event.preventDefault();
      return;
    }
    // Without the click that would follow: it would choose whatever lies under the finger now.
    if (letGo('drop') && event.cancelable) event.preventDefault();
  };
  const touchCancel = () => {
    pinched?.on.cancel();
    pinched = null;
    letGo('cancel');
  };

  const down = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    if (!(event.target instanceof Element) || on.busy(event.target)) return;
    from = { x: event.clientX, y: event.clientY, target: targetOf(event.target) };
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    if (held) held.move(event.clientX, event.clientY, event);
    else if (from && Math.hypot(event.clientX - from.x, event.clientY - from.y) > PULL) {
      const { target, x, y } = from;
      from = null;
      held = on.lift(target, x, y);
      held?.move(event.clientX, event.clientY, event);
    }
  };
  const up = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') letGo('drop');
  };

  const click = (event: MouseEvent) => {
    if (!(event.target instanceof Element) || on.busy(event.target)) return;
    // Links and buttons on the page do nothing while it is being built.
    event.preventDefault();
    event.stopPropagation();
    if (performance.now() < deaf) return;
    on.tap(targetOf(event.target), event.clientX, event.clientY);
  };
  const refuse = (event: Event) => {
    if (event.target instanceof Element && on.busy(event.target)) return;
    event.preventDefault();
  };
  const letsGo = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && letGo('cancel')) event.stopPropagation();
  };
  const left = () => {
    letGo('cancel');
  };

  root.addEventListener('touchstart', touchStart, { passive: true });
  root.addEventListener('touchmove', touchMove, { passive: false });
  root.addEventListener('touchend', touchEnd, { passive: false });
  root.addEventListener('touchcancel', touchCancel);
  root.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  root.addEventListener('click', click, true);
  // Safari grows the whole page under two fingers unless it is told not to.
  const grow = (event: Event) => {
    if (pinched) event.preventDefault();
  };
  root.addEventListener('gesturestart', grow);
  root.addEventListener('gesturechange', grow);
  root.addEventListener('contextmenu', refuse);
  root.addEventListener('dragstart', refuse);
  root.addEventListener('selectstart', refuse);
  window.addEventListener('keydown', letsGo, true);
  window.addEventListener('blur', left);
  return () => {
    letGo('cancel');
    root.removeEventListener('touchstart', touchStart);
    root.removeEventListener('touchmove', touchMove);
    root.removeEventListener('touchend', touchEnd);
    root.removeEventListener('touchcancel', touchCancel);
    root.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    root.removeEventListener('click', click, true);
    root.removeEventListener('gesturestart', grow);
    root.removeEventListener('gesturechange', grow);
    root.removeEventListener('contextmenu', refuse);
    root.removeEventListener('dragstart', refuse);
    root.removeEventListener('selectstart', refuse);
    window.removeEventListener('keydown', letsGo, true);
    window.removeEventListener('blur', left);
  };
}
