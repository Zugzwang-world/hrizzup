# Featured game flipper
A neon arcade panel that flips through featured games with arrow buttons, each with an animated screen, blurb and sprites.

## What it is
A "featured game" box for a games page. Arrows (or the left and right keys) flip between entries; each entry has a title, a little animated screen drawn in SVG, a blurb and some bobbing sprites.

## Seen on
- [gamera.neocities.org](https://gamera.neocities.org/): a featured game heading with arrow buttons to flip through games, blurbs and small animations. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-featured-game-flipper` - root
- `__bar` (`__kicker`, `__count`) - title bar with the counter
- `__arrow` - previous and next buttons (`data-dir`)
- `__slides` holds `__slide` articles: `__name`, `__screen` (SVG), `__blurb`, `__sprites`
- `__foot` - links

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-text` | panel colours |
| `--ik-border`, `--ik-border-dark` | neon frame |
| `--ik-title` | game name colour |
| `--ik-arrow-bg`, `--ik-arrow-ink` | arrows |
| `--ik-font`, `--ik-heading-font` | fonts |
| `--ik-anim-time` | sprite speed |

Slots: add or remove `__slide` articles; the counter updates itself.

## Behaviour
The script shows one slide at a time (`hidden` on the others), wraps around at both ends and updates the counter. Nothing is stored. Reduced motion freezes the scenes and sprites.

## Accessibility
Buttons are labelled, arrow keys work, slides are announced politely, scenes have text alternatives.

## Remix ideas
- Pea-green handheld LCD screen with a plastic bezel.
- Trading-card style with a holo foil title.
- Book cover shelf with page-turn flips.
