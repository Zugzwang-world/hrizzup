# Drawing pad
A tiny retro paint window: pen, brush, spray can, eraser, 16 colours, undo and clear.

## What it is
A canvas wrapped in an old-desktop paint program frame. Draw with a mouse, a finger or a pen; keyboard users can draw too with Enter and the arrow keys.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [howsoonisnow.org](https://howsoonisnow.org/) - DRAW 4 ME! canvas with undo, fill, eraser, brush size, Submit, Clear, Download.

## Anatomy
- `.ik-drawing-pad` - root and tokens
- `__title` - gradient title bar with fake window buttons
- `__toolbox` - `__tool` toggle buttons, `__size` slider, `__act` buttons (Undo, Clear)
- `__well` - sunken frame holding `__canvas` and the keyboard `__cursor`
- `__palette` - `__swatch` buttons built by the script
- `__status` - status bar text

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | UI font |
| `--ik-face` | window grey |
| `--ik-light`, `--ik-dark`, `--ik-darker` | bevel edges |
| `--ik-title-from`, `--ik-title-to`, `--ik-title-text` | title bar |
| `--ik-ink` | UI text |
| `--ik-paper` | canvas background (on screen) |

Slots: window title, the `COLOURS` list in script.js, canvas `width` and `height` attributes.

## Behaviour
The sheet opens with a small starter doodle (a house, a sun, a flower and a scrawled caption) drawn by `doodle()` in script.js; Clear wipes it and Undo brings it back. Pointer events draw smooth rounded lines; the size slider changes the stroke. Undo keeps up to 20 snapshots, and Clear is undoable. Nothing is stored or uploaded; the picture lives until you leave. No animation, so no reduced-motion changes are needed.

## Accessibility
Tools are toggle buttons with `aria-pressed`. The canvas takes focus: Enter or Space lowers or lifts the pen, arrow keys move it (Shift for big steps) and a red ring shows where it is. Status messages are announced politely.

## Remix ideas
- A neon vaporwave sketchpad with a glowing chrome frame.
- A kid's chalkboard with chalk colours and a sponge for erasing.
- A pixel-snapping version with a visible grid.
