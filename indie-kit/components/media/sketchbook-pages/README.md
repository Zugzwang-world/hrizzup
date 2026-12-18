# Sketchbook pages
A spiral sketchbook spread: pencil doodles with wobbly lines on the left, a real scribble page on the right.

## What it is
Left page: inline SVG drawings roughened by an SVG turbulence filter, with handwritten notes. Right page: a canvas you can draw on with a grainy pencil, a red crayon or an eraser. Two spreads can be turned; each keeps your scribbles while the page is open.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [sneekrealm.neocities.org](https://sneekrealm.neocities.org/) - MS Paint forest doodle with an own-drawings credit line.

## Anatomy
- `.ik-sketchbook-pages` - root, tokens
- `__defs` - the hidden SVG with the wobble filter
- `__book` - cover, with `__page--left`, `__rings` (the spiral) and `__page--right`
- `__spread` - one left-page layout (`__sketch`, `__note`, `__note--low`)
- `__canvas` and `__hint` - the drawing page
- `__bar` - `__tools` and `__turn` with `__btn` buttons; `__num` page numbers

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-paper`, `--ik-paper-edge` | paper |
| `--ik-pencil` | pencil and text colour |
| `--ik-crayon` | crayon and accent colour |
| `--ik-ring` | spiral ring metal |
| `--ik-cover`, `--ik-cover-text` | book cover and button text |
| `--ik-line-w` | reserved line weight |

Slots: the sketches (any SVG with `filter="url(#ik-sketchbook-wobble)"`), notes, extra spreads.

## Behaviour
Each canvas stroke scatters many faint dots to imitate graphite; the eraser clears pixels; Clear wipes the page. Turning to another spread saves the current drawing in memory only; nothing is stored between visits. Pointer drawing only; keyboard users can still turn pages and read the sketches. No animation.

## Accessibility
Sketches carry text labels; buttons use `aria-pressed` for tools. Drawing needs a pointer, which is called out in the canvas label; everything else is keyboard operable.

## Remix ideas
- A dark charcoal sketchbook on black paper with white chalk and a smudge tool.
- A comic-panel notebook with speech bubbles instead of notes.
- A botany field journal with pressed-leaf drawings and Latin captions.
