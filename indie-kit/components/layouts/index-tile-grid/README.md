# Index tile grid
A home page that is a grid of picture-and-label tiles, one per section.

## What it is
The whole front page is a menu: each section of a personal site gets a bordered tile with a small picture and a lower-case label. Tiles reflow from three columns to one with no media queries.

## Seen on
- [altalenae.neocities.org](https://altalenae.neocities.org/): a home grid of image-and-label tiles, one per section. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-index-tile-grid` - root card
- `__head`, `__title`, `__sub` - header
- `__grid` - the auto-fitting list
- `__tile` (with a modifier per section) - link; `__pic` the picture, `__label` the name
- `__foot` - footer line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink`, `--ik-line` | card, text, outlines |
| `--ik-tile-a` to `--ik-tile-d` | picture palette |
| `--ik-hover` | hover shadow and focus ring |
| `--ik-font`, `--ik-title-font` | fonts |
| `--ik-gap` | tile spacing |

Slots: tile labels and pictures. Swap a glyph for an inline SVG or a CSS scene; add a tile by copying an `li`.

## Behaviour
No script. Hovering or focusing lifts a tile and turns its shadow pink; the current section is inverted via `aria-current`.

## Accessibility
All tiles are links with text labels, reachable by keyboard with a dashed focus ring; the glyph pictures are `aria-hidden`. Reduced motion removes the lift transition.

## Remix ideas
- Photo-booth strips instead of flat tiles.
- A dark mode with neon outlines for a cyber site.
- Sticker-style tiles slightly rotated at random angles.
