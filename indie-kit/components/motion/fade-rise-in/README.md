# Fade and rise in
A soft entrance: the element fades in while floating up a short way into place.

## What it is
The kindest entrance there is. Any element fades from nothing to full while drifting up from a little below its resting place. Put `--ik-i` on siblings to make them arrive in a gentle sequence.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-fade-rise-in` - put this on any element; it animates on load and ends exactly at the element's natural state
- `--ik-i` (set in the markup, e.g. `style="--ik-i:2"`) - position in a sequence, multiplied by `--ik-step`
- `.ik-demo__*` - the specimen sheet in the demo only

## Customise
| Token | Controls | Sensible range |
|---|---|---|
| `--ik-duration` | length of the rise | 0.3s to 1.6s |
| `--ik-delay` | wait before it starts | 0s to 3s |
| `--ik-ease` | timing curve of the rise | any cubic-bezier() or steps() |
| `--ik-distance` | start offset below the resting place | 8px to 80px |
| `--ik-step` | delay added per --ik-i | 0s to 0.25s |

Slots: the element you put the class on (anything: a heading, a drawn sticker, a button, a picture), and `--ik-i` where a sequence helps. All motion uses only transform, opacity, filter, clip-path or custom properties, so it never moves the layout around it.

## Behaviour
The motion runs once when the element appears, in pure CSS, and the element ends in its natural resting state (exits end hidden). The demo's script only powers the Replay button: it swaps each animated element for a fresh copy so the animation restarts. It stores nothing. With reduced motion, movement is replaced by a short fade (an exit simply fades out).

## Accessibility
Animation never changes the text or the order of the page, so screen readers see the content as normal. Reduced motion removes all movement, blur and scaling. Nothing flashes. The Replay button is a real button with a visible focus ring.

## Remix ideas
- Rise from the right instead (swap the keyframe to translateX) for a diary that turns pages sideways.
- Add a tiny blur at the start for a dreamy, out-of-focus arrival.
- Triple the distance and slow it down for a dramatic title card.
