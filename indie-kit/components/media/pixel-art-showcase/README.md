# Pixel art showcase
A little sprite-viewer window that shows hand-made 16 by 16 pixel art scaled up crisp, with a palette list you can poke.

## What it is
Four original sprites (a mushroom, a robot, a cat and a ghost) drawn from text maps onto a canvas with no smoothing. Choose a sprite, change the size, toggle a pixel grid, recolour it, and click a swatch to light up only that colour's pixels.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [artwork.neocities.org](https://artwork.neocities.org/) - Row of about eleven small character gifs.

## Anatomy
- `.ik-pixel-art-showcase` - root, tokens, `data-ik-scale` (pixels per sprite pixel)
- `__title` and `__name` - the window bar
- `__tabs` and `__tab` - sprite picker, each with a `__thumb` canvas
- `__canvaswrap` and `__canvas` - the big view
- `__side` with `__swatches` (`__sw`, `__chip`, `__count`), `__tools` (`__btn`) and `__tip`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-panel`, `--ik-line` | window colours |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-accent` | active outline and buttons |
| `--ik-check-a`, `--ik-check-b` | transparency checkerboard |
| `--ik-px` | screen pixels per sprite pixel (set by the script) |

Slots: the `SPRITES` table in `script.js`: each sprite is 16 rows of the left 8 columns, mirrored automatically, with a letter-to-colour map. Add one and a matching tab button.

## Behaviour
The script paints sprites with `fillRect`, scales through CSS with `image-rendering: pixelated`, counts pixels per colour for the swatch list, and recolours by rotating hues (outlines stay put). Size goes from 6 to 24 screen pixels per sprite pixel. Nothing is stored.

## Accessibility
All controls are real buttons with `aria-pressed` where they toggle; the big canvas has a text label naming the sprite and colour count; the name is a status region. No motion is used.

## Remix ideas
- A four-shade pea-green handheld palette with an LCD frame around the canvas.
- Animated two-frame idle loops that switch every half second.
- A shop shelf of sprites with price tags and a coin counter.
