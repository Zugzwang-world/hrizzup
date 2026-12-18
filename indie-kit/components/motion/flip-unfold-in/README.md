# Flip and unfold in
Entrances that turn in 3D: flip around a vertical or horizontal axis, or unfold like a hinged card.

## What it is
Four 3D entrances on one set of tokens: `--flip-y` and `--flip-x` spin in around the middle, `--unfold-y` swings down from a top hinge and `--unfold-x` swings open from a left hinge.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-flip-unfold-in` - root class on each element
- `--flip-y`, `--flip-x`, `--unfold-y`, `--unfold-x` - the variants; each sets the starting angles and the hinge
- `--ik-i` - optional stagger position

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the turn | 0.3s to 1.6s |
| `--ik-delay` | wait before it starts | 0s to 3s |
| `--ik-ease` | timing curve of the turn | any cubic-bezier() or steps() |
| `--ik-perspective` | depth of the 3D effect | 300px to 1400px |
| `--ik-angle` | starting turn away | 40deg to 100deg |
| `--ik-step` | delay added per --ik-i | 0s to 0.2s |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` where a sequence helps. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Use `--unfold-y` for dropdown panels that open like a flap.
- Chain `--flip-y` through a gallery with `--ik-i` for a card-deal effect.
- Give it a glossy chrome face and a huge perspective for a shiny Y2K tile reveal.
