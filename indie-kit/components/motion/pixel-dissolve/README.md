# Pixel dissolve
A blocky pixel dissolve that builds an element in, or breaks it away, cell by cell.

## What it is
Two checkerboards of solid blocks sit over the element and are wiped away in stepped sweeps, so the thing seems to be built from pixels. `--in` builds the element up; `--out` dissolves it into the background. The blocks are painted in `--ik-cover`, so set that to the colour behind the element. Use it on containers (a div, a button), not on a bare image: images cannot hold the overlay.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pixel-dissolve` - root class; also makes the element a positioning box
- `--in`, `--out` - build up or dissolve away (out ends invisible)
- `::before` and `::after` - the two block layers

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the dissolve | 0.3s to 1.6s |
| `--ik-delay` | wait before it starts | 0s to 3s |
| `--ik-ease` | unused by the stepped motion | any cubic-bezier() or steps() |
| `--ik-pixel` | block size | 6px to 32px |
| `--ik-cover` | block colour | any colour |
| `--ik-steps` | number of jumps | 3 to 12 |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` where a sequence helps. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Make the blocks 4px and the cover black for a CRT power-on.
- Use big 28px blocks with a bright cover for a toy-brick build.
- Dissolve a whole page section out when a visitor presses a "close" button.
