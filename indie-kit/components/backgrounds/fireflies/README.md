# Fireflies
Dozens of glowing dots that wander over a dusk meadow, pulsing slowly and scattering when the pointer comes near.

## What it is
A summer-evening background. A single soft sprite is drawn once and stamped for each firefly with additive blending. Each bug steers lazily on two slow waves and has its own pulse: mostly dim, brightening to a glow at the peak, never faster than one beat every couple of seconds. Tree and grass silhouettes sit behind and in front of the canvas for depth, under a still, CSS-only sky: a haloed moon, a few fixed stars (`::before`) and a faint green glow over the meadow.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-fireflies` - root, tokens, `data-ik-count`
- `__scene` (back) with `__trees` and `__grass--back`; `__scene--front` with `__grass`: silhouettes (`aria-hidden`)
- `__canvas` - the fireflies (`aria-hidden`)
- `__card` - sample journal card (`__kicker`, `__title`, `__text`, `__links`)

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom` | the dusk sky |
| `--ik-glow`, `--ik-glow-core` | firefly colours (read by the script) |
| `--ik-grass`, `--ik-grass-back` | silhouettes |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-edge`, `--ik-card-accent`, `--ik-font` | the card |

Slots: card text and `data-ik-count`. Swap the glow colours for blue-white to get a night-sea plankton look.

## Behaviour
The script moves each bug by elapsed time, nudges it away from the pointer if it is close, and redraws. It pauses in hidden tabs. With reduced motion one still frame is shown. The pointer only matters while it is over the page, and nothing is stored.

## Accessibility
Decorative layers are `aria-hidden` and the front grass has `pointer-events: none`, so links stay clickable. Card text is pale green on near-black (over 12:1). Glows fade smoothly and slowly, never blink.

## Remix ideas
- Pink sakura petals drifting up instead of fireflies, over a twilight temple.
- Embers rising from a campfire: orange sprites that shrink and fade as they climb.
- Bioluminescent bay: cyan glows drifting over dark water with a reflection of the card.
