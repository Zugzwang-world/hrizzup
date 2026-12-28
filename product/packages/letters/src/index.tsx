import type { CSSProperties, ReactElement } from 'react';

/** The ways a title can be made. `plain` is ordinary type. */
export const WAYS = [
  'plain',
  'paint',
  'chrome',
  'glitter',
  'bulbs',
  'cut',
  'sticker',
  'pixels',
] as const;

export type LettersProps = {
  text: string;
  way?: string;
  /** Which set of letters. */
  set?: string;
  ink?: string;
  shade?: string;
  style?: CSSProperties;
};

/** A title, with its real words in the page for everybody who can't see the picture. */
export function Letters({
  text,
  way = 'plain',
  set,
  ink,
  shade,
  style,
}: LettersProps): ReactElement {
  return (
    <span
      data-way={way}
      data-set={set}
      style={{
        color: ink,
        textShadow: shade && way !== 'plain' ? `0.05em 0.05em 0 ${shade}` : undefined,
        fontWeight: 700,
        overflowWrap: 'anywhere',
        ...style,
      }}
    >
      {text}
    </span>
  );
}

const safe = (text: string) => text.replace(/[&<>"']/g, (one) => `&#${one.charCodeAt(0)};`);

/** The same title as a picture (an SVG data address), for the server and for print. */
export function letters(
  text: string,
  _way: string,
  _set: string,
  ink: string,
  _shade: string,
  wide: number,
  high: number,
): string {
  const size = Math.min(high * 0.8, (wide / Math.max(1, [...text].length)) * 1.6);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wide} ${high}" width="${wide}" height="${high}"><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="${size}" fill="${safe(ink)}">${safe(text)}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
