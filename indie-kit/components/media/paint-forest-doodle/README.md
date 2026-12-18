# Paint forest doodle
A crude forest doodle in a retro paint-program window you can scribble on.

## What it is
The indie-web habit of posting your own rough MS-Paint-style drawings, with a note saying so. A 320x220 canvas holds a deliberately wobbly forest (pines, sun, clouds, mushrooms, a path, one tiny bird), framed as a 90s paint window with toolbox, colour palette and status bar. Visitors can draw over it, undo everything or start blank.

## Seen on
- [sneekrealm.neocities.org](https://sneekrealm.neocities.org/): a forest doodle made in a basic paint program, shown with a credit line saying the drawings are the author's own. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-paint-forest-doodle` - root figure, tokens
- `__window`, `__titlebar`, `__title`, `__winbtns` - window chrome
- `__workspace`, `__tools`, `__tool`, `__size`, `__action` - toolbox
- `__paper`, `__canvas` - the picture
- `__palette`, `__swatch` - 16 colours (built by the script)
- `__status`, `__hint`, `__pos` - status bar
- `__credit` - the own-drawings note

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | window font |
| `--ik-chrome`, `--ik-light`, `--ik-dark`, `--ik-darker` | the bevel set |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-text` | text colour |
| `--ik-paper` | blank canvas |
| `--ik-credit` | credit note |

Slots: window title, credit line, `COLORS` and the `paintForest` function in `script.js` (swap it to draw your own scene, or paste a data URL image).

## Behaviour
Pointer events draw with pencil, brush, spray or eraser at three sizes in the chosen colour; the status bar shows coordinates. "undo all" repaints the forest; "blank" clears to white. Drawings are not saved. Nothing animates.

## Accessibility
Controls are buttons with `aria-pressed` and focus outlines. Drawing needs a pointer or touch, so it is an optional extra; the credit line and label carry the meaning. The canvas has a text description.

## Remix ideas
- A sketchbook-on-lined-paper frame with a pencil-only toolbox.
- A night-time forest palette with glow-in-the-dark brush colours.
- A gallery of three doodles with next/previous buttons.
