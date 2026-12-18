# Slide in from every edge
Four slide-in entrances, from the left, right, top or bottom, sharing one set of tokens.

## What it is
One animation, four directions. Add the root class plus a modifier (`--left`, `--right`, `--top`, `--bottom`) and the element slides in from that edge while fading up. Wrap it in something with `overflow: hidden` if you do not want the page to widen while it travels.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-slide-in-directions` - the root class on each animated element
- `--left`, `--right`, `--top`, `--bottom` - the four variants; they only set the start offset
- `--ik-i` - optional stagger position

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the slide | 0.3s to 1.6s |
| `--ik-delay` | wait before it starts | 0s to 3s |
| `--ik-ease` | timing curve of the slide | any cubic-bezier() or steps() |
| `--ik-distance` | start offset | 24px to 400px |
| `--ik-step` | delay added per --ik-i | 0s to 0.2s |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` where a sequence helps. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Use `--left` and `--right` alternately down a timeline page, like speech in a chat.
- Shorten the distance to 12px and use it for dropdown menus.
- Add a hard overshoot ease for a punchy zine-style headline.
