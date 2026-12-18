# Gif tile flow
A page whose body is a dense flowing wall of 150 tiny mixed-size looping tiles.

## What it is
Instead of a gallery with captions, the wall of tiny gifs IS the page. The script lays out as many tiles as you ask for, each one a pure-CSS loop (dots, stripes, checkers, spinning colour wheel, blinkers, watching eyes, stars, hearts, rain, waves) in a random hue and size, packed with grid dense-flow so there are no holes.

## Seen on
- [abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/): a packed wall of about 150 small mixed-size thumbnails and gifs under the intro, serving as the page's visual body. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-gif-tile-flow` - root; `data-ik-count`, `data-ik-seed`
- `__intro`, `__title`, `__text`, `__freeze` - header and freeze button
- `__wall` - the dense grid
- `__tile` with `--dots`, `--stripes`, `--checker`, `--spin`, `--blink`, `--eye`, `--star`, `--heart`, `--rain`, `--wave` - one tile; the script writes `--h` (hue), `--w`, `--h2` (spans)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-text` | typography |
| `--ik-bg` | page colour |
| `--ik-accent` | title and button |
| `--ik-cell`, `--ik-gap` | tile size and spacing |
| `--ik-speed` | base loop speed |

Slots: intro text, tile count, seed. Add a tile kind by adding a `__tile--name` rule and putting its name in `KINDS` in `script.js`. To use real gifs, swap the generated spans for `<img>` elements in the same grid.

## Behaviour
On load the script builds the tiles from a seeded generator (same wall every visit). Hovering a tile zooms it. "freeze the wall" pauses every loop. Nothing is stored. Reduced motion freezes everything and disables zoom.

## Accessibility
The wall is a single `role="img"` with a text label, since the tiles are decoration. The freeze control is a button with `aria-pressed`. No tile blinks faster than twice a second.

## Remix ideas
- A pastel version with only hearts, clouds and sparkles.
- A monochrome 1-bit version with dithered patterns.
- Tiles that link to your favourite pages, with the animation as their icon.
