/**
 * After a step, everything that stands somewhere else slides there from where it was, in 180 ms, by `transform` alone. What landed
 * comes from the hand and settles with a tiny overshoot. With less motion asked for, everything is simply there.
 */
const quiet = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** What these movements are called, so that whoever measures the page can wait for them. */
export const SLIDE = 'hz-slide';

export type Places = Map<string, { x: number; y: number; w: number; h: number }>;

const things = (sheet: HTMLElement) =>
  Array.from(sheet.querySelectorAll<HTMLElement>('[data-thing]'));

export function places(sheet: HTMLElement): Places {
  const found: Places = new Map();
  for (const node of things(sheet)) {
    const rect = node.getBoundingClientRect();
    found.set(node.dataset.thing as string, {
      x: rect.left + window.scrollX,
      y: rect.top + window.scrollY,
      w: rect.width,
      h: rect.height,
    });
  }
  return found;
}

export function slide(
  sheet: HTMLElement,
  before: Places,
  landed?: { id: string; box: DOMRect },
): void {
  if (quiet()) return;
  const seen = { top: window.scrollY - 200, bottom: window.scrollY + window.innerHeight + 200 };
  const moves: (() => void)[] = [];
  for (const node of things(sheet)) {
    const id = node.dataset.thing as string;
    const rect = node.getBoundingClientRect();
    const [x, y] = [rect.left + window.scrollX, rect.top + window.scrollY];
    if (landed?.id === id) {
      const { box } = landed;
      const scale = rect.width ? box.width / rect.width : 1;
      const from = `translate(${box.left - rect.left}px, ${box.top - rect.top}px) scale(${scale})`;
      moves.push(() => {
        node.animate(
          [
            { transform: from, transformOrigin: '0 0', zIndex: 3 },
            { transform: 'none', transformOrigin: '0 0', zIndex: 3 },
          ],
          { id: SLIDE, duration: 220, easing: 'cubic-bezier(.2, 1.25, .4, 1)' },
        );
      });
      continue;
    }
    const was = before.get(id);
    if (!was || (Math.abs(was.x - x) < 1 && Math.abs(was.y - y) < 1)) continue;
    const near = (top: number, tall: number) => top < seen.bottom && top + tall > seen.top;
    if (!near(y, rect.height) && !near(was.y, was.h)) continue;
    moves.push(() => {
      node.animate(
        [{ transform: `translate(${was.x - x}px, ${was.y - y}px)` }, { transform: 'none' }],
        {
          id: SLIDE,
          duration: 180,
          easing: 'cubic-bezier(.2, .8, .2, 1)',
        },
      );
    });
  }
  for (const move of moves) move();
}
