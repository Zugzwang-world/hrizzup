/**
 * The host sheet (design, section 9): one small stylesheet, emitted once per page as `ik:host`, that makes
 * every element draw exactly as on the kit's own page whatever the site around it says. Its text is pinned to
 * the design note's by `render/render.test.tsx`.
 *
 * 1. `.ik-host` cuts off everything the page passes down (font, colour, `color-scheme`, `overflow-wrap`), gives
 *    the browser's defaults in the light scheme sized by the reader's root font size, keeps `z-index` inside
 *    (`isolation`) and is the containing block of anything absolutely placed inside it (`position: relative`).
 * 2. Everything inside reverts to the browser's own styles, undoing Tailwind's preflight and the site's own
 *    unlayered rules (`a`, `:focus-visible`). Its (0,2,0) loses to every kit rule, which the scope prefix makes
 *    at least (0,3,0).
 * 3. SVG is left out of the reset, since `all: revert` would roll back its presentation attributes; on `svg`,
 *    everything inside it and their pseudo-elements only what preflight changes is reverted (`display` and
 *    `vertical-align` on `svg` itself, the box properties on all of them). The design note's first version
 *    reverted the box properties on `svg` alone, which left preflight's `border: 0 solid` and `box-sizing`
 *    on every shape inside and on their pseudo-elements; T35's node-by-node comparison found it.
 * 4. A link without an address still looks like one, so an element draws the same before its addresses are set.
 */
export const HOST_SHEET = [
  '.ik-host{all:initial;display:block;position:relative;isolation:isolate;color-scheme:light;font-size:1rem;overflow-wrap:anywhere;-webkit-text-size-adjust:100%;text-size-adjust:100%}',
  '.ik-host.ik-host :where(:not(svg,svg *)),.ik-host.ik-host :where(:not(svg,svg *))::before,.ik-host.ik-host :where(:not(svg,svg *))::after{all:revert}',
  '.ik-host.ik-host :where(svg){display:revert;vertical-align:revert}',
  '.ik-host.ik-host :where(svg,svg *),.ik-host.ik-host :where(svg,svg *)::before,.ik-host.ik-host :where(svg,svg *)::after{box-sizing:revert;margin:revert;padding:revert;border:revert}',
  '.ik-host.ik-host :where(a:not([href])){color:LinkText;text-decoration:underline}',
].join('\n');

/** What `ElementStyles` names the host sheet (`<style href="ik:host" precedence="ik">`). */
export const HOST_HREF = 'ik:host';
