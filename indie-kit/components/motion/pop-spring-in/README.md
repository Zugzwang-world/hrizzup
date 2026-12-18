# Pop spring in
A bouncy entrance: the element pops up from tiny, overshoots its size and wobbles to rest.

## What it is
A springy pop for stickers, badges and buttons. It scales up from small, overshoots, undershoots and settles, like a jelly sweet landing on a plate.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pop-spring-in` - the whole effect, on any element
- `--ik-i` - optional stagger position

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the whole pop and wobble | 0.3s to 1.6s |
| `--ik-delay` | wait before it starts | 0s to 3s |
| `--ik-ease` | curve between wobble steps | any cubic-bezier() or steps() |
| `--ik-scale` | starting size | 0 to 0.6 |
| `--ik-pop` | overshoot amount | 0.05 to 0.5 |
| `--ik-step` | delay added per --ik-i | 0s to 0.2s |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` where a sequence helps. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Squash and stretch the pop (scaleX and scaleY out of step) for a cartoon feel.
- Make the overshoot huge and fast for sticker-sheet "peel and slap" arrivals.
- Pair it with a tiny rotate wobble for a spinning confetti heart.
