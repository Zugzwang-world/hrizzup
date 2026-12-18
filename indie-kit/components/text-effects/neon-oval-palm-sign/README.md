# Neon oval palm sign
A welcome sign of a palm tree in a neon oval with lettering that slowly changes between blue, green, red and warm white, plus a power switch.

## What it is
A hand-bent neon sign on a brick wall: two glowing oval tubes, a sun, a palm and a wave line drawn as inline SVG, and a big WELCOME whose letters each step through four neon colours out of step with each other. A switch turns the sign off (dead grey glass) and back on with a short warm-up stutter.

## Seen on
- [divergentrays.com](https://divergentrays.com/) - a welcome banner of a palm in an oval with neon lettering in blue, green, red and warm white. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-neon-oval-palm-sign` - root, `data-ik-state` is `on`, `warm` or `off`
- `__oval` - the SVG, with `__tube` parts (outer, inner, sun, trunk, frond, wave)
- `__word` - lettering, one `span` per letter
- `__sub` - the small line under it
- `__caption`, `__switch` - the power button

## Customise
| Token | Controls |
|---|---|
| `--ik-blue`, `--ik-green`, `--ik-red`, `--ik-warm` | the four tube colours |
| `--ik-off` | unlit glass |
| `--ik-glow` | glow radius |
| `--ik-cycle` | colour cycle length |
| `--ik-font` | lettering font |

Slots: change the word (add or remove `span`s, and adjust the `nth-child` delays), the sub line, the picture.

## Behaviour
Colours are a stepped CSS animation. The button flips `data-ik-state`; the warm-up flickers about twice a second. Nothing is stored. Reduced motion shows fixed colours and no flicker.

## Accessibility
Whole word read once via `aria-label`; picture has a label; switch uses `aria-pressed`; text glow is on a dark wall for contrast. No fast flashing.

## Remix ideas
- A pink-and-teal diner sign with a coffee cup in the oval.
- A flickering "OPEN" that only lights when the visitor's local time is daytime.
- A pastel "sleepy" version with soft glow and a crescent moon instead of a palm.
