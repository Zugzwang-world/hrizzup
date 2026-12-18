# Stamp slam in
A rubber-stamp slam: it lands big and turned, thumps down, bounces and ends flat with ink-dark pressure.

## What it is
Great for "APPROVED", "SOLD", "NEW!" and every other label that wants to land with authority. It starts large and slightly turned, slams down smaller than its final size, rebounds a touch bigger, and rests flat. The ink-dark flash at impact comes from a quick contrast filter.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-stamp-slam-in` - the whole effect, on any element
- `--ik-angle` - the turn; the sign flips for a stamp that comes in from the other side

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the slam and bounce | 0.3s to 1.6s |
| `--ik-delay` | wait before it starts | 0s to 3s |
| `--ik-ease` | curve of the first fall | any cubic-bezier() or steps() |
| `--ik-scale` | starting size | 1.5 to 4 |
| `--ik-angle` | starting turn | -30deg to 30deg |
| `--ik-ink` | impact darkness | 1 to 2 |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` where a sequence helps. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Use a negative angle and a red double-border label for a mail-room look.
- Slam a heading with a big scale and a long delay at the end of a page load.
- Add a tiny screen shake on the parent for a heavier hit.
