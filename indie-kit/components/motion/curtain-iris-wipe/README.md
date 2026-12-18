# Curtain and iris wipes
Reveal content like a stage: curtains that part from the middle, a drape that drops, an iris that opens.

## What it is
Four wipes built on `clip-path`: `--curtain` parts from the centre line, `--drape` lowers from the top edge, `--iris` opens a circle from the middle and `--iris-corner` opens one from the top-left corner. Each variant only sets the start and end shapes, so you can invent your own.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-curtain-iris-wipe` - root class
- `--curtain`, `--drape`, `--iris`, `--iris-corner` - the variants
- `--ik-from` and `--ik-to` - the clip shapes

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the wipe | 0.3s to 1.6s |
| `--ik-delay` | wait before it starts | 0s to 3s |
| `--ik-ease` | timing curve of the wipe | any cubic-bezier() or steps() |
| `--ik-from` | starting clip-path shape | inset(), circle(), polygon() |
| `--ik-to` | ending clip-path shape | normally inset(0) |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` (set in the markup, e.g. `style="--ik-i: 2"`) where a sequence helps: each step adds 0.12s to the delay. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Use `--iris` on a round avatar for a "camera opens" intro.
- Pair `--curtain` with velvet colours for a puppet-theatre guestbook.
- Write your own `--ik-from: polygon(...)` heart or star for a shaped reveal.
