# Drop and settle
The element falls from above, lands with a squash and bounces a few times before it rests.

## What it is
Gravity for page furniture. The element drops from above, hits its place with a little squash, rebounds in three shrinking bounces and sits still. Its pivot is the bottom edge so it lands like a toy.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-drop-and-settle` - the whole effect, on any element
- `--ik-i` - optional stagger position

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the fall and bounces | 0.3s to 1.6s |
| `--ik-delay` | wait before it falls | 0s to 3s |
| `--ik-ease` | curve of the fall and rebounds | any cubic-bezier() or steps() |
| `--ik-distance` | drop height | 60px to 400px |
| `--ik-angle` | tilt while falling | -20deg to 20deg |
| `--ik-step` | delay added per --ik-i | 0s to 0.2s |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` where a sequence helps. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Drop letters of a headline one by one with a larger `--ik-step`.
- Reverse the direction for balloons that float up and settle.
- Swap the squash for a jelly wobble for a soft kawaii version.
