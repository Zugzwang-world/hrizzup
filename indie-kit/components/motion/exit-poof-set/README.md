# Exit set: shrink, poof, fly
Three ways to leave the page: shrink away, vanish in a puff of dust, or fly off the corner.

## What it is
Exit animations for things that should leave rather than just vanish. `--shrink` spins down to nothing, `--fly` zooms off to the top-right, and `--poof` hides the element behind two puffs of dust. They end invisible, so use them to dismiss a notice, a popup or a sticker. Put them on a new class or attribute change of your own to trigger them at the right moment.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-exit-poof-set` - root class
- `--shrink`, `--fly` - animate the element itself
- `--poof` - goes on a wrapper; the wrapper's single child shrinks away while its `::before` and `::after` puff dust

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the exit | 0.3s to 1.6s |
| `--ik-delay` | wait before it leaves | 0s to 3s |
| `--ik-ease` | timing curve of the exit | any cubic-bezier() or steps() |
| `--ik-distance` | flight distance for --fly | 80px to 600px |
| `--ik-angle` | spin while leaving | -90deg to 90deg |
| `--ik-dust` | dust colour | any colour |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture); to send several away in turn, give each its own `--ik-delay`. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Trigger `--poof` on a "delete" button in a to-do list.
- Use `--fly` with a large angle for a paper-plane "message sent".
- Colour the dust pink with sparkles for a magical-girl vanish.
