# Ordered dither gradient
A slowly moving glow rendered in only four colours with an 8 by 8 Bayer dither, in five switchable palettes.

## What it is
A smooth-looking field is computed for each pixel (a diagonal ramp plus two wandering blobs and a faint ripple), then each value is snapped to one of four palette colours. Which of the two nearest colours a pixel gets is decided by a threshold from an 8 by 8 Bayer grid, which produces the crosshatch dot patterns of old 1-bit and 4-colour screens. The canvas is tiny and stretched with `image-rendering: pixelated`.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-dither-gradient` - root, tokens and `data-ik-*` settings
- `__canvas` - the dithered field
- `__card` - a plain black-and-white window: `__bar`, `__title`, `__text`, `__palettes` with `__pick` buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-p0` to `--ik-p3` | the four palette colours (the script writes these when a palette is picked) |
| `--ik-card-bg`, `--ik-card-ink`, `--ik-card-line` | window colours |
| `--ik-font` | font |

Palettes live in `PALETTES` at the top of `script.js` (four `#rrggbb` colours each, dark to light). Slots: window text, `data-ik-pixel` (size of each dot, higher is chunkier and faster), `data-ik-palette` (starting palette), `data-ik-speed`.

## Behaviour
About 20 frames a second, stopping when the tab is hidden or the section is off screen. Picking a palette redraws at once and remembers the choice in `localStorage` under `ik:dither-gradient`. With reduced motion one still frame is drawn and redrawn on resize or palette change.

## Accessibility
The canvas has no content. The window text is black on near-white regardless of palette. Palette buttons are real buttons with `aria-pressed` and a dotted focus ring. The field moves slowly and smoothly with no flashing.

## Remix ideas
- Two-colour 1-bit version with a bigger pixel size and a chunky window shadow.
- Sunset gradient that rises with the visitor's local time of day.
- Halftone-newsprint variant using a rotated dot grid instead of the Bayer grid.
