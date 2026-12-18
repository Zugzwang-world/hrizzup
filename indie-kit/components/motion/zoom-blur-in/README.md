# Zoom blur in
The element rushes in from far away, huge and blurry, and snaps into sharp focus.

## What it is
A camera-focus entrance. The element starts oversized, out of focus and see-through, and then shrinks down to its place while the blur clears. It uses only transform, opacity and filter, so it works on text and pictures alike. Wrap it in an element with `overflow: hidden` if a large start size would otherwise widen the page.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-zoom-blur-in` - the whole effect, on any element
- `--ik-scale`, `--ik-blur` - starting size and blur

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the zoom | 0.3s to 1.6s |
| `--ik-delay` | wait before it starts | 0s to 3s |
| `--ik-ease` | timing curve of the zoom | any cubic-bezier() or steps() |
| `--ik-scale` | starting size | 1.5 to 6 |
| `--ik-blur` | starting blur | 4px to 40px |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` where a sequence helps. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Start tiny instead (scale 0.2) for a "zooming away" feel reversed.
- Add a hue-rotate to the blur for a vaporwave glitch arrival.
- Use a gentle 1.2 scale and 3px blur for a subtle focus-pull on a hero title.
