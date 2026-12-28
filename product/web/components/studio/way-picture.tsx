import { type Band, isWordy, type Thing } from '@hrizzup/page';
import styles from './drawers.module.css';

/** A small picture of a way to lie, drawn with as many blocks as this part of the page has things: words as lines, all else as areas. */
const W = 84;
const H = 60;

type Block = { x: number; y: number; w: number; h: number; r?: number };

function blocks(way: Band['way'], count: number, columns: number): Block[] {
  const n = Math.min(Math.max(count, way === 'full' ? 1 : 2), 6);
  const all = Array.from({ length: n }, (_, at) => at);
  switch (way) {
    case 'one': {
      const shown = all.slice(0, 3);
      const h = (H - 8 - (shown.length - 1) * 4) / shown.length;
      return shown.map((at) => ({ x: 20, y: 4 + at * (h + 4), w: 44, h }));
    }
    case 'side': {
      const of = Math.min(columns, 3);
      const w = (W - 16 - (of - 1) * 5) / of;
      return Array.from({ length: of }, (_, at) => ({ x: 8 + at * (w + 5), y: 12, w, h: 36 }));
    }
    case 'grid': {
      const w = 21;
      return Array.from({ length: 6 }, (_, at) => ({
        x: 7 + (at % 3) * (w + 3.5),
        y: 8 + Math.floor(at / 3) * 24,
        w,
        h: 20,
      }));
    }
    case 'strip':
      return [
        { x: 7, y: 8, w: 32, h: 20 },
        { x: 42, y: 8, w: 18, h: 20 },
        { x: 63, y: 8, w: 14, h: 20 },
        { x: 7, y: 31, w: 16, h: 20 },
        { x: 26, y: 31, w: 31, h: 20 },
      ];
    case 'list':
      return Array.from({ length: 4 }, (_, at) => ({ x: 10, y: 9 + at * 13, w: 64, h: 3 }));
    case 'full':
      return [{ x: 0, y: 0, w: W, h: H }];
    default:
      return [
        { x: 9, y: 9, w: 27, h: 22, r: -7 },
        { x: 43, y: 6, w: 30, h: 20, r: 5 },
        { x: 27, y: 33, w: 32, h: 20, r: 3 },
      ];
  }
}

export function WayPicture({
  way,
  things,
  columns = 2,
}: {
  way: Band['way'];
  things: readonly Thing[];
  columns?: number | undefined;
}) {
  const lines = way === 'one' || way === 'side' || way === 'full';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={styles.way} aria-hidden="true">
      {blocks(way, things.length, columns).map((block, at) => {
        const thing = things[at];
        const wordy = lines && thing && isWordy(thing);
        const turn = block.r
          ? `rotate(${block.r} ${block.x + block.w / 2} ${block.y + block.h / 2})`
          : undefined;
        return wordy && way !== 'full' ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: a drawing, always made anew
          <g key={at}>
            {[0, 1, 2]
              .filter((row) => 3 + row * 6 < block.h)
              .map((row) => (
                <rect
                  key={row}
                  x={block.x}
                  y={block.y + 2 + row * 6}
                  width={row === 2 ? block.w * 0.6 : block.w}
                  height={2.5}
                />
              ))}
          </g>
        ) : (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: a drawing, always made anew
            key={at}
            x={block.x}
            y={block.y}
            width={block.w}
            height={block.h}
            transform={turn}
          />
        );
      })}
    </svg>
  );
}
