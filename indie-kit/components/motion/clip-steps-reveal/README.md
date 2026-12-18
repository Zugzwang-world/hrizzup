# Stepped clip reveal
A chunky, stepped wipe that uncovers lines, boxes and pictures in jumps, like a printer or a loading bar.

## What it is
A clip-path wipe that moves in jumps instead of gliding. `--across` uncovers left to right (great for a line of text), `--down` top to bottom (a box) and `--up` bottom to top (a picture, like a photocopier scan).

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-clip-steps-reveal` - root class
- `--across`, `--down`, `--up` - direction of the reveal
- `--ik-steps` - number of jumps, a plain number

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the whole reveal | 0.3s to 1.6s |
| `--ik-delay` | wait before it starts | 0s to 3s |
| `--ik-ease` | unused by the stepped motion; kept for restyling to a smooth wipe | any cubic-bezier() or steps() |
| `--ik-steps` | number of jumps | 3 to 24 |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` (set in the markup, e.g. `style="--ik-i: 2"`) where a sequence helps: each step adds 0.12s to the delay. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Use 40 steps and `--across` for a typewriter line.
- Pair `--up` with a halftone picture for a photocopy-scan look.
- Set ease to a smooth curve and steps to 1 for a plain wipe.
