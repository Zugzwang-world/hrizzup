# Stagger cascade
List items, chips and pictures arrive one after another, each a little behind the last.

## What it is
The cascade is a pure CSS sequence. Give every item the root class and a number in `--ik-i` (0, 1, 2, ...). The delay is `--ik-delay + --ik-i x --ik-step`. No script computes anything, so server-rendered lists and static pages work as they are.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-stagger-cascade` - the root class, on each item
- `--ik-i` - the item's position, written into the markup (`style="--ik-i:3"`)
- `--ik-step` - gap between neighbours

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of each item's own motion | 0.3s to 1.6s |
| `--ik-delay` | wait before the first item | 0s to 3s |
| `--ik-ease` | timing curve of each item | any cubic-bezier() or steps() |
| `--ik-distance` | sideways slide offset | 0px to 60px |
| `--ik-step` | delay between neighbours | 0.03s to 0.2s |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` where a sequence helps. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Cascade a grid of badges with `--ik-i` counted across rows.
- Make the step 0.2s and the distance 0 for a slow "typewriter" list.
- Use it for a nav menu that opens with its links tumbling in.
