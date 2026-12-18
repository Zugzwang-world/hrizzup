# Paint program window
A tiny working paint program in a bevelled window: pencil, brush, spray, fill, stamp, eraser, palette, undo and clear.

## What it is
A terracotta-and-cream paint window with a toolbox, a 16-colour palette, a size slider and a canvas that starts with a little house drawing. Everything draws for real, with mouse, touch, pen or keyboard.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-paint-app-window` - root and tokens
- `__titlebar`, `__ctrl` - title bar
- `__tools` with `__tool` (`data-ik-tool`), `__size`, `__act` (`data-ik-act`) - the toolbox
- `__sheet`, `__canvas`, `__cursor` - drawing area and the keyboard pen marker
- `__palette`, `__swatch` - colours
- `__status`, `__hint`, `__pos` - status bar

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-face`, `--ik-light`, `--ik-dark` | window face and bevels |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar |
| `--ik-sheet-bg` | canvas background (the starter scene paints over it) |
| `--ik-select` | selected tool |
| `--ik-ink` | interface text |

Slots: the `COLOURS` array and the `scene()` function in `script.js` (delete the call for a blank sheet), the canvas `width` and `height`, and the title text.

## Behaviour
Pointer events draw on a canvas, scaled so it fits any width. The bucket does a scanline flood fill with a little tolerance, the spray scatters dots, the stamp drops a star. Undo keeps the last 12 steps. Nothing is stored or uploaded. Nothing animates.

## Accessibility
All controls are real buttons or a range input with visible focus. Focus the canvas and use arrow keys to move the pen, Space or Enter to dab and Shift with arrows to draw (Ctrl for bigger steps). Hint and status text are announced politely.

## Remix ideas
- A 1-bit black and white canvas with dither patterns instead of colours.
- A kawaii sticker-book where the stamp tool drops hearts and cats.
- A guestbook doodle pad that exports its canvas as a data link.
