/**
 * The frame's sheet (docs/design/pages.md, section 4, and pages-speed.md, section 6.1): plain TypeScript with no React, so the
 * website's checks can read the very text the page serves.
 */

/** What the frame's sheet is called (`<style href="hz:frame@2" precedence="hz">`): React writes each `href` once. */
export const FRAME_HREF = 'hz:frame@2';

/**
 * The frame's sheet, its whole text. Every selector is a `.hz-` class or a child chain from one, so nothing reaches inside an
 * `.ik-host` (elements.md, section 9: nothing styles a host from outside). `font-size: 1rem` and `text-size-adjust: 100%` come right
 * after `all: initial`, as in the host sheet, since `all: initial` would otherwise put the text back to 16 px whatever the reader's
 * text size, and at 200% the frame's heading and links wouldn't grow. No `font-family`: the browser's default font, the same one the
 * elements start from. `all: revert` gives the frame's own heading, list and links the browser's defaults, beating Tailwind's
 * preflight, which sits in a layer. `Canvas`, `CanvasText` and `color-scheme: light` are the browser's own light colours, matching
 * the host sheet's pinned light scheme, so a phone in dark mode sees what a phone in light mode does.
 *
 * The slot draws later (`content-visibility: auto`, with a 30rem placeholder height until it has been drawn once), so the browser
 * skips the styling, layout and painting of slots far below the window. That also turns on paint containment, which clips at the
 * slot's padding box, so the slot has a transparent **room**: padding with an equal negative margin, 1.5rem above and below its host
 * and as wide as the column's own side padding, where the clip falls. The host sits exactly where it did, and no shadow or glow of an
 * element is cut. `pointer-events: none` keeps the room from taking a click (the host's `all: initial` gives `auto` back to it).
 */
export const FRAME_SHEET = [
  '.hz-page{all:initial;font-size:1rem;-webkit-text-size-adjust:100%;text-size-adjust:100%;display:block;min-height:100dvh;background:Canvas;color:CanvasText;color-scheme:light}',
  '.hz-column{display:block;box-sizing:border-box;width:100%;max-width:58rem;margin-inline:auto;padding:1.5rem 1rem}',
  '@media (min-width:40rem){.hz-column{padding:2rem 1.5rem}}',
  '.hz-name,.hz-views,.hz-views>ul,.hz-views>ul>li,.hz-views>ul>li>a{all:revert}',
  '.hz-name,.hz-views>ul>li>a{overflow-wrap:anywhere}',
  '.hz-elements{display:grid;grid-template-columns:minmax(0,1fr);row-gap:2rem}',
  '.hz-slot{min-width:0;margin:-1.5rem -1rem;padding:1.5rem 1rem;pointer-events:none;content-visibility:auto;contain-intrinsic-block-size:auto 30rem}',
  '@media (min-width:40rem){.hz-slot{margin-inline:-1.5rem;padding-inline:1.5rem}}',
].join('\n');
