# Retro grid floor with sun
A synthwave horizon: striped sun, mountain range and a perspective neon grid that rolls toward you, pure CSS.

## What it is
The 80s-future horizon. A gradient sky holds a sun sliced by widening gaps (a stacked mask), a jagged mountain silhouette sits on the horizon, and the floor is a tilted plane whose grid lines slide toward the viewer in an endless loop.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-retro-grid-floor` - root, sky gradient, tokens
- `__scene` - decorative layers (`aria-hidden`): `__sun`, `__range`, `__floor` holding `__grid`
- `__card` - sample mixtape card (`__tag`, `__title`, `__tracks`, `__note`)

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-mid`, `--ik-sky-low` | sky bands |
| `--ik-sun-top`, `--ik-sun-bottom` | sun gradient |
| `--ik-grid`, `--ik-floor`, `--ik-mountain` | floor and silhouette |
| `--ik-speed` | grid roll time per square |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-accent`, `--ik-font`, `--ik-head-font` | the card |

Slots: card text. The sky's horizon sits at 56% height; change that line and the `44%` values together to move it.

## Behaviour
Pure CSS. The grid element is rotated with `rotateX` inside a perspective container; animating its `background-position` by exactly one square makes a seamless loop. With reduced motion the grid is still.

## Accessibility
Decorative scene is `aria-hidden`. Card text is near-white on a dark panel (over 13:1). The roll is smooth and slow; nothing flashes.

## Remix ideas
- Blood-moon version: black grid, deep red sun with no stripes and a cracked horizon.
- Wireframe ocean: teal waves, a pale moon and the grid curving up at the edges.
- Pastel "soft arcade": peach sun, mint grid, a card styled like a game cartridge label.
