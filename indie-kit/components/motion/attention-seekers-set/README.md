# Attention seekers (set)
Four one-shot attention grabbers for any element: shake, nod, tada and wobble, each able to repeat on a loop.

## What it is
A small family of "look here" motions. Add `.ik-attention-seekers-set` and one variant to any sticker, heading or button. Each motion plays once when the element appears and ends at rest, so it is safe on a page that stays put. Set `--ik-iterations: infinite` to repeat; each play ends at 60% of the duration so the loop breathes.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-attention-seekers-set` - the base, on every item
- `--shake` - quick side to side, for "no" or an error
- `--nod` - a forward dip in perspective, for "yes"
- `--tada` - shrink, then a rocking pop, for good news
- `--wobble` - a sway that settles, for a gentle poke
- `[data-ik-loop]`, `[data-ik-paused]` - repeat forever / freeze (the demo switches use them)

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.6s to 2s | one play, including the resting tail |
| `--ik-delay` | 0s to 2s | wait before it plays |
| `--ik-ease` | any easing | easing |
| `--ik-distance` | 4px to 20px | shake and wobble travel |
| `--ik-angle` | 3deg to 15deg | rotation size |
| `--ik-scale` | 1.05 to 1.3 | tada peak |
| `--ik-iterations` | `1`, `3`, `infinite` | how many times it plays |

Stagger several items with `style="--ik-i: N"`; each step adds 0.1s.

## Behaviour
CSS keyframes on `transform` only. The demo script restarts an animation (by briefly clearing `animation-name`), wires the Replay and Repeat buttons, and replays one specimen on click or Space/Enter. Nothing is stored. Reduced motion: every variant becomes a short fade.

## Accessibility
Plays once by default, so it is not a distraction; looping is opt-in. Nothing flashes: the fastest part is a side step every 0.07s of a 1.2s play, with a pause after. Keep looping off for items near body text.

## Remix ideas
- A "new message" ping: `--wobble` looping slowly on an envelope icon.
- Form errors: `--shake` on the failed field and `--nod` on the success tick.
- Sale badges that go `--tada` every few seconds with `--ik-iterations: infinite` and a long duration.
