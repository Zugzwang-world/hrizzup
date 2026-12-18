# Starfield (twinkle, pure CSS)
A night sky of four tiled star layers that twinkle out of step, with a moon, shooting stars and a pine ridge, all in CSS.

## What it is
A full-bleed night-sky background with no script and no images. Four transparent layers of tiled radial-gradient "stars" fade in and out at different speeds, so the sky seems to shimmer without any single star flashing. A sample card sits on top to show text stays readable.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-starfield-twinkle-css` - root: the sky gradient and all tokens
- `__sky` - holds the decorative layers (`aria-hidden`)
- `__stars` with `--far`, `--mid`, `--near`, `--warm` - the four star layers, each its own tile size and twinkle timing
- `__moon`, `__shooter` (and `--b`), `__ridge`, `__window` - scenery
- `__card` - the sample content card (`__title`, `__sub`, `__list`, `__foot`, `__sign`)

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-mid`, `--ik-sky-bottom` | the sky gradient |
| `--ik-star`, `--ik-star-warm` | star colours |
| `--ik-twinkle` | base twinkle period (layers scale it) |
| `--ik-moon`, `--ik-ridge` | moon and silhouette |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-accent`, `--ik-font` | the card |

Slots: the card's text; delete `__moon`, `__shooter` or `__ridge` freely. To add density, add `radial-gradient(...)` stops to a layer.

## Behaviour
Pure CSS. Each layer animates opacity between 0.35 and 1, slowly, so nothing flashes. Two shooting stars cross every 11 and 15 seconds. With reduced motion the layers hold still and the shooting stars are hidden.

## Accessibility
Decorative layers are `aria-hidden`. The card text is light on a dark, near-opaque panel (over 10:1). No flashing; reduced motion stops all movement.

## Remix ideas
- A daytime version: pale blue sky, no stars, tiny drifting dandelion seeds in the star layers.
- Pixel-art night: square stars with `image-rendering` look, chunky moon, and a 4-colour palette.
- Winter solstice: snow-white stars, aurora gradient at the horizon, a frosty card.
