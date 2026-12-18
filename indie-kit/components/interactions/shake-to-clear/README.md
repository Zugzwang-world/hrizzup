# Shake to clear
A scribble-slate toy that you draw on, then wipe by scribbling wildly back and forth, shaking your phone, or pressing a button.

## What it is
A drawing board in a chunky red toy frame. Draw with a mouse, finger or the arrow keys; shake the pointer side to side (or the device) and the whole toy rattles, graphite crumbs fall and the screen wipes clean. The two knobs turn as your line moves, as a nod to the toys that inspired the idea.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-shake-to-clear` - root; `data-ik-shakes` is how many direction reversals count as a shake; `data-ik-doodle="off"` starts with a blank screen instead of the sample doodle
- `__top`, `__brand`, `__model` - the name plate
- `__bezel`, `__screen` - the frame and the `<canvas>` drawing area (`__dust` holds falling crumbs)
- `__controls` - bottom row holding `__knob` (two decorative dials), `__panel`, `__hint`, `__btn`, `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-frame`, `--ik-frame-light`, `--ik-frame-dark` | toy body colours |
| `--ik-screen` | screen colour |
| `--ik-line` | pen colour (read by the script) |
| `--ik-ink` | text colour on the frame |
| `--ik-knob`, `--ik-knob-dark` | dial colours |
| `--ik-shake-time` | length of the rattle |

Slots: the brand and model text, the hint, the status messages in `script.js`.

## Behaviour
On load the script draws a sample doodle (a little street of houses in one stair-step line) so there is something to shake off. Pointer drawing is a stream of line segments on a 640 by 340 canvas, scaled to the CSS size. A shake is `data-ik-shakes` horizontal reversals of more than 14 canvas pixels within 0.8 seconds. Device shaking (strong acceleration three times within 0.9 seconds) works wherever the browser reports motion without a permission prompt; the button is the guaranteed route. Clearing rattles the frame, blurs the screen, drops crumbs, wipes and counts the erase. Nothing is stored. With reduced motion the board wipes instantly with no rattle or crumbs.

## Accessibility
The canvas is focusable: arrow keys draw (Shift for longer strokes) and Delete or Backspace clears. A real button clears for anyone who cannot shake. Results are announced in a status region. Screen readers are told the canvas is a drawing surface; the drawing itself is not described. Nothing flashes.

## Remix ideas
- A chalkboard with a dusty eraser cloud and white chalk lines.
- A snow globe where a shake clears the drawing and sends glitter swirling.
- A tiny pixel-art whiteboard for a guestbook with a "Shred it" paper-feed animation.
