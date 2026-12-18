# Rubber band
A stretch-and-snap elastic motion for any element: wide and flat, tall and thin, then smaller overshoots until it settles home.

## What it is
The cartoon elastic. Hover, focus or replay and the element stretches sideways while squashing down, snaps the other way, and wobbles with shrinking amplitude. Split a heading into one span per letter and each letter can be twanged on its own, or ripple in sequence with `--ik-i`.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-rubber-band` - put on any element (letters, stickers, buttons, paragraphs)
- `style="--ik-i: N"` - stagger index; each step delays by 0.06s on replay
- `[data-ik-on]` - plays the motion without hovering (the demo's button uses it)

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.5s to 1.6s | the whole stretch and settle |
| `--ik-delay` | 0s to 1s | wait before it plays |
| `--ik-ease` | any easing | easing between steps |
| `--ik-scale` | 1.1 to 1.6 | first stretch; the squash is the opposite |

Slots: the element's content.

## Behaviour
A single `transform: scale()` keyframe animation, one iteration, ending at 1:1. The demo script sets `data-ik-on` on everything for 1.6 seconds on Replay, so letters ripple by their `--ik-i`. Reduced motion: a short dip in opacity.

## Accessibility
For split headings, put the whole word in `aria-label` on the heading and `aria-hidden` on the letter spans. Letters are focusable in the demo so keyboard users can twang them; remove `tabindex` if you would rather they were not tab stops. Nothing flashes.

## Remix ideas
- A word-art logo where every letter snaps when the page loads, left to right.
- Pixel-art stickers that stretch in whole steps with `steps(6)`.
- Navigation tabs that twang when selected.
