# Layered space nebula
Four blurred colour clouds drifting between two star fields and a ringed planet, with gentle pointer parallax between the layers.

## What it is
A deep-space backdrop made of stacked layers: far clouds, far stars, mid clouds, near stars and a front layer holding a planet. The clouds are huge radial gradients, blurred and combined with the `screen` blend so colours glow where they overlap. Each layer shifts by a different amount as the pointer moves, which gives depth.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-nebula-gradient` - root, tokens and parallax variables
- `__layer` with `--far`, `--stars-far`, `--mid`, `--stars-near`, `--front` - the depth layers
- `__cloud` with `--violet`, `--teal`, `--magenta`, `--amber` - the blurred colour blobs
- `__planet` - a ringed planet drawn in CSS
- `__chart` - a dashed, hand-labelled constellation in inline SVG (`__chart-line`, `__chart-stars`, `__chart-label`)
- `__layer--meteor` / `__meteor` - one shooting star that streaks past every `--ik-meteor` seconds
- `__card` - sample newsletter: `__kicker` (with `__issue`), `__title`, `__text`, `__list`, `__seeing` with its `__pips` meter, `__links`

## Customise
| Token | Controls |
|---|---|
| `--ik-void` | deep space colour |
| `--ik-violet`, `--ik-teal`, `--ik-magenta`, `--ik-amber` | the four clouds |
| `--ik-star` | star colour |
| `--ik-card`, `--ik-text`, `--ik-gold` | card colours and trim |
| `--ik-drift` | how slowly the clouds move |
| `--ik-meteor` | seconds between shooting stars |
| `--ik-font` | font |

Slots: newsletter text and the event list.

## Behaviour
CSS animates the cloud drift, the near-star twinkle and a single faint shooting star that crosses once every `--ik-meteor` seconds (about a second of travel, never a flash). The script only writes `--ik-px` and `--ik-py` (from minus one to one) while a mouse or pen moves over the section; the layers use them in `transform`. Touch is ignored; with reduced motion nothing animates, the meteor stays hidden and the parallax is off. Nothing is stored.

## Accessibility
Sky layers are `aria-hidden` and have `pointer-events: none`. The card is cream text on near-black violet. Nothing flashes; the twinkle fades over six seconds.

## Remix ideas
- Sunset nebula in oranges and pinks with a pixelated sun.
- Green and amber "alien planet" sky with two moons.
- Black-and-white film-negative cosmos with only one accent colour.
