import qrcode from 'qrcode-generator';
import styles from './ui.module.css';

/**
 * A code to scan, as one drawn shape: sharp at any size, on paper too. It is dark on light whatever the screen looks like, with the
 * four empty squares round it that scanners need. Works on the server, so a page that only shows one sends no code to the phone.
 */
export function qrPath(value: string): { size: number; path: string } {
  const code = qrcode(0, 'M');
  // The library reads each letter as one byte, so the address goes in as the bytes of its UTF-8 form.
  code.addData(String.fromCharCode(...new TextEncoder().encode(value)), 'Byte');
  code.make();
  const count = code.getModuleCount();
  let path = '';
  for (let row = 0; row < count; row += 1) {
    let from = -1;
    for (let column = 0; column <= count; column += 1) {
      const dark = column < count && code.isDark(row, column);
      if (dark && from < 0) from = column;
      if (!dark && from >= 0) {
        path += `M${from + 4} ${row + 4}h${column - from}v1h-${column - from}z`;
        from = -1;
      }
    }
  }
  return { size: count + 8, path };
}

export function Qr({
  value,
  label,
  ink = '#121211',
  ground = '#ffffff',
  className,
}: {
  /** What a phone opens: a whole address. */
  value: string;
  /** What it leads to, for somebody who can't see it: "Code for Mali's page". */
  label: string;
  /** Dark on light only: many phones don't read it the other way round. */
  ink?: string;
  ground?: string;
  className?: string;
}) {
  const { size, path } = qrPath(value);
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={[styles.qr, className].filter(Boolean).join(' ')}
    >
      <rect width={size} height={size} fill={ground} />
      <path d={path} fill={ink} />
    </svg>
  );
}
