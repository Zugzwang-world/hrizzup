# Vignette and film grain
An old home-movie look over a drawn sunset scene: shaking film grain, dark corner vignette, dust, a scratch and a gentle projector flicker, with two sliders.

## What it is
A full-bleed "found footage" background. The picture underneath is an inline SVG (a lighthouse at sunset, drawn for this kit); on top sit four film layers. The grain is an SVG noise filter used as a repeating tile with an overlay blend, jumped around in steps so it crawls like real film.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-vignette-grain` - root and tokens
- `__scene` - the SVG picture (swap it for any image or video)
- `__dust` - light and dark specks that drift
- `__grain` - noise layer, blended with overlay
- `__scratch` - a thin vertical scratch that appears now and then
- `__vignette` - darkened corners
- `__card` - sample caption card with `__controls` (two range inputs)

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-mid`, `--ik-sky-low` | the sky |
| `--ik-sea-top`, `--ik-sea-low` | the sea |
| `--ik-silhouette` | dark shapes |
| `--ik-card`, `--ik-text` | card colours |
| `--ik-grain`, `--ik-vig` | strengths (the sliders write these) |
| `--ik-flicker-time` | flicker cycle |
| `--ik-font` | card font |

Slots: reel label, title, text, and `data-ik-grain` / `data-ik-vignette` (0 to 100) for the starting strengths.

## Behaviour
The script reads the two data attributes, sets `--ik-grain` and `--ik-vig`, and keeps them in step with the sliders. Nothing is stored. Reduced motion freezes grain, dust, scratch and flicker; the look stays.

## Accessibility
Film layers are `aria-hidden` and ignore the pointer. The card is cream on near-black. The grain moves in six small jumps a second, which is texture, not a flash; the flicker is a 7% brightness dip every few seconds.

## Remix ideas
- Black-and-white silent-film version with a heavier vignette and title cards.
- Faded VHS holiday tape: warm colours, a date stamp in the corner, tracking lines.
- Snapshot-wash version where the grain is coloured and the vignette is cream.
