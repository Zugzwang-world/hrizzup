import type { HandName, TextFace } from '@hrizzup/remix';
import { preload } from 'react-dom';
import './type.css';

/**
 * The typefaces a person's page can be set in, and six handwritings: open typefaces, served by us, Latin letters (other
 * scripts fall back to the visitor's own). `type.css` declares them, so a browser fetches a file only when a page is set in it.
 */
export type Face = {
  readonly family: string;
  /** Its files, at the addresses `type.css` gives them. */
  readonly files: readonly string[];
  /** Handwritings stand small in their box: by how much they are set larger so they read like the type beside them. */
  readonly size: number;
  /** The distance of lines that suits it. */
  readonly lines: number;
  readonly heaviest: number;
};

export const FACES: Readonly<Record<TextFace, Face>> = {
  grotesk: {
    family: "'hz grotesk', 'hz grotesk else', sans-serif",
    files: [new URL('./type/grotesk.woff2', import.meta.url).href],
    size: 1,
    lines: 1.45,
    heaviest: 850,
  },
  serif: {
    family: "'hz serif', 'hz serif else', serif",
    files: [new URL('./type/serif.woff2', import.meta.url).href],
    size: 1.04,
    lines: 1.45,
    heaviest: 850,
  },
  slab: {
    family: "'hz slab', 'hz slab else', serif",
    files: [new URL('./type/slab.woff2', import.meta.url).href],
    size: 1.02,
    lines: 1.45,
    heaviest: 850,
  },
  mono: {
    family: "'hz mono', ui-monospace, monospace",
    files: [new URL('./type/mono.woff2', import.meta.url).href],
    size: 0.94,
    lines: 1.5,
    heaviest: 700,
  },
  round: {
    family: "'hz round', 'hz round else', sans-serif",
    files: [
      new URL('./type/round.woff2', import.meta.url).href,
      new URL('./type/round-heavy.woff2', import.meta.url).href,
    ],
    size: 1,
    lines: 1.5,
    heaviest: 700,
  },
  narrow: {
    family: "'hz narrow', 'hz narrow else', sans-serif",
    files: [new URL('./type/narrow.woff2', import.meta.url).href],
    size: 1.06,
    lines: 1.4,
    heaviest: 700,
  },
  typewriter: {
    family: "'hz typewriter', 'Courier New', monospace",
    files: [
      new URL('./type/typewriter.woff2', import.meta.url).href,
      new URL('./type/typewriter-heavy.woff2', import.meta.url).href,
    ],
    size: 1,
    lines: 1.4,
    heaviest: 700,
  },
  news: {
    family: "'hz news', 'hz news else', serif",
    files: [
      new URL('./type/news.woff2', import.meta.url).href,
      new URL('./type/news-heavy.woff2', import.meta.url).href,
    ],
    size: 0.96,
    lines: 1.5,
    heaviest: 700,
  },
};

export const HAND_FACES: Readonly<Record<HandName, Face>> = {
  annie: {
    family: "'hz annie', 'hz annie else', cursive",
    files: [new URL('./type/hand-annie.woff2', import.meta.url).href],
    size: 1.3,
    lines: 1.3,
    heaviest: 400,
  },
  cedar: {
    family: "'hz cedar', 'hz cedar else', cursive",
    files: [new URL('./type/hand-cedar.woff2', import.meta.url).href],
    size: 1.25,
    lines: 1.35,
    heaviest: 400,
  },
  dawning: {
    family: "'hz dawning', 'hz dawning else', cursive",
    files: [new URL('./type/hand-dawning.woff2', import.meta.url).href],
    size: 1.5,
    lines: 1.15,
    heaviest: 400,
  },
  nextdoor: {
    family: "'hz nextdoor', 'hz nextdoor else', cursive",
    files: [new URL('./type/hand-nextdoor.woff2', import.meta.url).href],
    size: 1.15,
    lines: 1.4,
    heaviest: 400,
  },
  zeyada: {
    family: "'hz zeyada', 'hz zeyada else', cursive",
    files: [new URL('./type/hand-zeyada.woff2', import.meta.url).href],
    size: 1.6,
    lines: 1.05,
    heaviest: 400,
  },
  again: {
    family: "'hz again', 'hz again else', cursive",
    files: [new URL('./type/hand-again.woff2', import.meta.url).href],
    size: 1.45,
    lines: 1.05,
    heaviest: 400,
  },
};

/** The type of a page, and the handwriting on it. A name nobody knows gives the plain ones. */
export const faceOf = (name: string): Face =>
  Object.hasOwn(FACES, name) ? FACES[name as TextFace] : FACES.grotesk;
export const handOf = (name: string): Face =>
  Object.hasOwn(HAND_FACES, name) ? HAND_FACES[name as HandName] : HAND_FACES.annie;

/**
 * Asks for a typeface while the page is still on its way. Called where a page's first screen is drawn, never for one further down:
 * its letters then stand in their own type from the first paint, and nothing moves when the file arrives.
 */
export function fetchFace({ files }: Face): void {
  for (const file of files) {
    preload(file, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }
}
