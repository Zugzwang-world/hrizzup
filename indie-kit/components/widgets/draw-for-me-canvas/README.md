# Draw for me canvas
A "draw something for me" page: a doodle canvas with a wish prompt, brush, fill, eraser, undo, clear, download and submit-to-the-fridge.

## What it is
Visitors answer a prompt from the site owner by drawing on a lined-paper canvas. Tools: brush with size slider, flood fill, eraser, twelve crayon swatches, undo (20 steps), clear and download as PNG. Submit pins a thumbnail onto a fridge strip.

## Seen on
A "DRAW 4 ME!" canvas with undo, fill, eraser, brush size, submit, clear and download, as seen on [howsoonisnow.org](https://howsoonisnow.org/). This is an original rebuild of the idea, with our own look and code.

## Anatomy
- `.ik-draw-for-me-canvas` - root and tokens
- `__head`, `__title`, `__prompt`, `__mini` - heading and wish line
- `__paper` and `__canvas` - the taped lined paper and the drawing surface
- `__tools`, `__tool`, `__size`, `__swatches`, `__swatch`, `__act` - the toolbox
- `__say` - status line (live region)
- `__wall`, `__fridge`, `__pin` - submitted drawings

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-ink` | text and outlines |
| `--ik-paper`, `--ik-line`, `--ik-margin` | notebook paper and its rules |
| `--ik-board`, `--ik-board-dark` | outer board |
| `--ik-accent`, `--ik-accent-text` | submit button and title shadow |
| `--ik-tape` | the washi tape |

Slots: the list of wishes and the colour swatches are arrays at the top of `script.js`; canvas size comes from the `width` and `height` attributes.

## Behaviour
Pointer drawing with smooth round strokes (touch works, scrolling is disabled on the canvas only). Fill is a tolerant flood fill so anti-aliased edges are covered. Each stroke, fill or clear stores an undo snapshot. Download saves the canvas as a PNG. Submit adds a thumbnail to the fridge on this page; swap that handler for a `fetch` to your own server. Nothing is stored between visits. There is no animation.

## Accessibility
Keyboard drawing: focus the canvas, press Enter to lower or lift the pen, arrows to move (Shift for bigger steps), F to fill. All tools are real buttons with a pressed state, the swatches have labels and status messages go through a live region.

## Remix ideas
- A chalkboard version: black canvas, pastel chalk colours and a dusty frame.
- A pixel-grid sketchpad with only eight colours and chunky 4px strokes.
- A "complete the postcard" mode with a pre-printed stamp and address lines around the canvas.
