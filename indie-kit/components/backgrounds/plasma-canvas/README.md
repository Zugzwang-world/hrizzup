# Old-school plasma (canvas)
A chunky demoscene plasma from four sine waves and a looping colour table, with a scrolling greetings bar and a palette-rotate button.

## What it is
The classic demo effect. For every cell of a small grid the script adds four sine waves (horizontal, vertical, diagonal and radial), turns the sum into an index and looks the colour up in a 256-entry table that loops through four token colours. The grid is stretched over the page with hard pixel edges. A text bar scrolls along the bottom like a demo's greetings line.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-plasma-canvas` - root, tokens, `data-ik-cols`
- `__canvas` - the plasma (`aria-hidden`)
- `__card` - sample credits card with `__bar`, `__body`, `__title`, `__text`, `__credits`, `__btn`
- `__scroll` - the greetings bar (`aria-hidden`, a duplicate of nothing important)

## Customise
| Token | Controls |
|---|---|
| `--ik-pal-1` to `--ik-pal-4` | palette stops; hex values, read by the script |
| `--ik-speed` | speed multiplier (read by the script) |
| `--ik-scroll-time` | scroller duration |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-edge`, `--ik-bar-bg`, `--ik-bar-text`, `--ik-accent`, `--ik-font` | the card |

Slots: card and scroller text; `data-ik-cols` (fewer cells is chunkier and faster).

## Behaviour
The script rebuilds the picture every frame, pauses in hidden tabs, and the button cycles the red, green and blue channels of the colour table through four orders (so one palette gives four looks). With reduced motion one frame is drawn and the button still re-colours it. Nothing is stored.

## Accessibility
Canvas and scroller are decorative. The scroller repeats nothing the card does not already say. The card is near-white on near-black. The plasma drifts slowly and has no strobing.

## Remix ideas
- Fire palette (black, red, orange, yellow) on a lower-resolution grid for an ember wall.
- Monochrome pea-soup handheld greens with a 4-colour table and dithered edges.
- Oil-slick: smooth pearly pastels with a much larger grid and slower speed.
