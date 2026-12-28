import type { HandName, TextFace } from '@hrizzup/remix';
import localFont from 'next/font/local';

/**
 * The typefaces a person's page can be set in, and six handwritings: open typefaces, served by us, Latin letters (other
 * scripts fall back to the visitor's own). None is preloaded: a browser fetches a file only when a page is set in it.
 */
const grotesk = localFont({
  src: './type/grotesk.woff2',
  weight: '100 900',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
});
const serif = localFont({
  src: './type/serif.woff2',
  weight: '200 900',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
});
const slab = localFont({
  src: './type/slab.woff2',
  weight: '100 900',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
});
const mono = localFont({
  src: './type/mono.woff2',
  weight: '300 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'monospace'],
});
const round = localFont({
  src: [
    { path: './type/round.woff2', weight: '400' },
    { path: './type/round-heavy.woff2', weight: '700' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
});
const narrow = localFont({
  src: './type/narrow.woff2',
  weight: '400 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
});
const typewriter = localFont({
  src: [
    { path: './type/typewriter.woff2', weight: '400' },
    { path: './type/typewriter-heavy.woff2', weight: '700' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: ['Courier New', 'monospace'],
});
const news = localFont({
  src: [
    { path: './type/news.woff2', weight: '400' },
    { path: './type/news-heavy.woff2', weight: '700' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
});

const annie = localFont({ src: './type/hand-annie.woff2', display: 'swap', preload: false });
const cedar = localFont({ src: './type/hand-cedar.woff2', display: 'swap', preload: false });
const dawning = localFont({ src: './type/hand-dawning.woff2', display: 'swap', preload: false });
const nextdoor = localFont({ src: './type/hand-nextdoor.woff2', display: 'swap', preload: false });
const zeyada = localFont({ src: './type/hand-zeyada.woff2', display: 'swap', preload: false });
const again = localFont({ src: './type/hand-again.woff2', display: 'swap', preload: false });

export type Face = {
  readonly family: string;
  /** Handwritings stand small in their box: by how much they are set larger so they read like the type beside them. */
  readonly size: number;
  /** The distance of lines that suits it. */
  readonly lines: number;
  readonly heaviest: number;
};

export const FACES: Readonly<Record<TextFace, Face>> = {
  grotesk: { family: grotesk.style.fontFamily, size: 1, lines: 1.45, heaviest: 850 },
  serif: { family: serif.style.fontFamily, size: 1.04, lines: 1.45, heaviest: 850 },
  slab: { family: slab.style.fontFamily, size: 1.02, lines: 1.45, heaviest: 850 },
  mono: { family: mono.style.fontFamily, size: 0.94, lines: 1.5, heaviest: 700 },
  round: { family: round.style.fontFamily, size: 1, lines: 1.5, heaviest: 700 },
  narrow: { family: narrow.style.fontFamily, size: 1.06, lines: 1.4, heaviest: 700 },
  typewriter: { family: typewriter.style.fontFamily, size: 1, lines: 1.4, heaviest: 700 },
  news: { family: news.style.fontFamily, size: 0.96, lines: 1.5, heaviest: 700 },
};

export const HAND_FACES: Readonly<Record<HandName, Face>> = {
  annie: { family: annie.style.fontFamily, size: 1.3, lines: 1.3, heaviest: 400 },
  cedar: { family: cedar.style.fontFamily, size: 1.25, lines: 1.35, heaviest: 400 },
  dawning: { family: dawning.style.fontFamily, size: 1.5, lines: 1.15, heaviest: 400 },
  nextdoor: { family: nextdoor.style.fontFamily, size: 1.15, lines: 1.4, heaviest: 400 },
  zeyada: { family: zeyada.style.fontFamily, size: 1.6, lines: 1.05, heaviest: 400 },
  again: { family: again.style.fontFamily, size: 1.45, lines: 1.05, heaviest: 400 },
};

/** The type of a page, and the handwriting on it. A name nobody knows gives the plain ones. */
export const faceOf = (name: string): Face =>
  Object.hasOwn(FACES, name) ? FACES[name as TextFace] : FACES.grotesk;
export const handOf = (name: string): Face =>
  Object.hasOwn(HAND_FACES, name) ? HAND_FACES[name as HandName] : HAND_FACES.annie;
