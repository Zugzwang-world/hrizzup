'use client';

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { bestLines, inPieces, LONG, type Measured, type SetLines } from './lines.ts';

/** Said on a sheet when the words around have another size: whoever fills a room measures again. */
const AGAIN = 'sheet-again';

/** Runs `fit` once the letters have come, and again whenever the room changes. */
function useFit(fit: () => void) {
  const kept = useRef(fit);
  kept.current = fit;
  const room = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = room.current;
    if (!element) return;
    const again = () => kept.current();
    again();
    document.fonts.ready.then(again);
    const watch = new ResizeObserver(again);
    watch.observe(element);
    const sheet = element.closest('[data-keeps]');
    sheet?.addEventListener(AGAIN, again);
    return () => {
      watch.disconnect();
      sheet?.removeEventListener(AGAIN, again);
    };
  }, []);
  return room;
}

/** Whether everything that is written stands inside whatever it stands in, up to the sheet itself. */
function holds(sheet: HTMLElement): boolean {
  const slack = sheet.offsetWidth / 200;
  return [...sheet.querySelectorAll<HTMLElement>('p, li, h2')].every((words) => {
    const { top, bottom, right } = words.getBoundingClientRect();
    for (let room = words.parentElement; room; room = room.parentElement) {
      const box = room.getBoundingClientRect();
      if (top < box.top - slack || bottom > box.bottom + slack || right > box.right + slack)
        return false;
      if (room === sheet) return true;
    }
    return true;
  });
}

/**
 * The sheet itself. However much somebody has to say, nothing falls off the paper: the words are set smaller together (`--s`) until
 * everything stands on it, and what grows takes the room that is left. `data-over` says that even the `smallest` wasn't enough.
 */
export function Keeps({
  children,
  smallest,
  className,
  style,
}: {
  children: ReactNode;
  smallest: number;
  className?: string | undefined;
  style?: CSSProperties;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = sheet.current;
    if (!element) return;
    let wide = 0;
    const keep = () => {
      wide = element.offsetWidth;
      let size = 1;
      const fits = () => {
        element.style.setProperty('--s', size.toFixed(2));
        element.dispatchEvent(new Event(AGAIN));
        return holds(element);
      };
      let stands = fits();
      while (!stands && size > smallest) {
        size = Math.max(smallest, size - 0.05);
        stands = fits();
      }
      element.toggleAttribute('data-over', !stands);
    };
    keep();
    document.fonts.ready.then(keep);
    // Its height never changes by itself, and what `keep` does changes neither: so this ends.
    const watch = new ResizeObserver(() => element.offsetWidth !== wide && keep());
    watch.observe(element);
    return () => watch.disconnect();
  }, [smallest]);
  return (
    <div ref={sheet} data-keeps="" className={className} style={style}>
      {children}
    </div>
  );
}

/**
 * Its content as large as the room allows, by one number: the size of its letters. Measured, not guessed, so it holds for every
 * typeface and every language. `most` is how many lines it may break into, `top` the size it never passes (in the sheet's unit).
 */
export function Fitted({
  children,
  most,
  top,
  className,
  style,
}: {
  children: ReactNode;
  most?: number;
  top?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const inner = useRef<HTMLDivElement>(null);
  const room = useFit(() => {
    const [box, element] = [room.current, inner.current];
    if (!box || !element) return;
    // The room's own gap is one unit of the sheet, whatever that is on this screen or paper.
    const unit = Number.parseFloat(getComputedStyle(box).columnGap);
    // A room that isn't given its height by the sheet takes what its words need, up to the height it may have.
    const roof = Number.parseFloat(getComputedStyle(box).maxHeight);
    const tall = Number.isFinite(roof) ? roof : box.clientHeight;
    const wide = box.clientWidth;
    const roomiest = Math.min(tall * 1.5, top ? top * unit : Number.POSITIVE_INFINITY);
    const fits = (size: number) => {
      element.style.fontSize = `${size}px`;
      if (element.scrollWidth > wide + 0.5 || element.offsetHeight > tall + 0.5) return false;
      if (!most) return true;
      const line = Number.parseFloat(getComputedStyle(element).lineHeight);
      return Math.round(element.offsetHeight / line) <= most;
    };
    const largest = () => {
      if (fits(roomiest)) return roomiest;
      let [least, highest] = [1, roomiest];
      for (let step = 0; step < 14; step += 1) {
        const middle = (least + highest) / 2;
        if (fits(middle)) least = middle;
        else highest = middle;
      }
      return least;
    };
    element.style.overflowWrap = '';
    let size = largest();
    // One endless word makes all the others tiny: then it is broken, as a printer would.
    if (element.textContent?.split(/\s+/).some((word) => [...word].length > LONG)) {
      element.style.overflowWrap = 'anywhere';
      const broken = largest();
      if (size < broken * 0.6) size = broken;
      else element.style.overflowWrap = '';
    }
    fits(size);
  });
  return (
    <div ref={room} className={className} style={{ ...style, columnGap: 'var(--u)' }}>
      <div ref={inner}>{children}</div>
    </div>
  );
}

/** Letters from edge to edge: the words broken where the lines, each as wide as the sheet, fill the room best. */
export function Poster({
  text,
  turned = false,
  className,
  style,
}: {
  text: string;
  /** Up the sheet instead of across it. */
  turned?: boolean | undefined;
  className?: string;
  style?: CSSProperties;
}) {
  const [set, setSet] = useState<(SetLines & { high: number }) | null>(null);
  const room = useFit(() => {
    const box = room.current;
    const pen = document.createElement('canvas').getContext('2d');
    if (!box || !pen) return;
    const { fontWeight, fontFamily, fontStyle } = getComputedStyle(box);
    const SIZE = 200;
    pen.font = `${fontStyle} ${fontWeight} ${SIZE}px ${fontFamily}`;
    // What is black on the paper, not the box around it: so lines stand equally far apart whatever letters they have.
    const measure = (words: string): Measured => {
      const ink = pen.measureText(words);
      return {
        wide: (ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight) / SIZE,
        left: ink.actualBoundingBoxLeft / SIZE,
        up: ink.actualBoundingBoxAscent / SIZE,
        down: ink.actualBoundingBoxDescent / SIZE,
      };
    };
    const [across, high] = [box.clientWidth, box.clientHeight];
    const size = turned ? { wide: high, tall: across } : { wide: across, tall: high };
    setSet({ ...bestLines(inPieces(text), size, measure), high });
  });
  return (
    <div ref={room} className={className} style={style}>
      {set ? (
        <svg
          width={turned ? set.tall : '100%'}
          height={turned ? '100%' : set.tall}
          role="img"
          aria-label={text}
        >
          <g {...(turned ? { transform: `matrix(0 -1 1 0 0 ${set.high})` } : {})}>
            {set.lines.map(({ text: words, size, x, y }) => (
              <text key={`${words}${y}`} x={x} y={y} fontSize={size}>
                {words}
              </text>
            ))}
          </g>
        </svg>
      ) : (
        <span>{text}</span>
      )}
    </div>
  );
}

/** Says when the sheet stands: letters and pictures there, everything in its size. The photographer waits for `data-ready`. */
export function Ready() {
  useEffect(() => {
    let gone = false;
    const look = async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)));
      for (let frame = 0; frame < 3; frame += 1) await new Promise(requestAnimationFrame);
      if (!gone) document.documentElement.dataset.ready = 'true';
    };
    look();
    return () => {
      gone = true;
      delete document.documentElement.dataset.ready;
    };
  }, []);
  return null;
}
