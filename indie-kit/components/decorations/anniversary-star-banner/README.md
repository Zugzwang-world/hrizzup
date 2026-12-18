# Anniversary star banner
A pink celebration banner with two rows of flickering star tiles around a big "celebrating N years" caption.

## What it is
The kind of banner a site puts up for its birthday: little animated star tiles in two strips, a chunky caption between them. Every tile flickers on its own timing, so the rows shimmer without any large area flashing. A button adds one more year (and more stars), and another resets to the starting year.

## Seen on
[anlucas.neocities.org](https://anlucas.neocities.org/) has a pink banner with two rows of flickering star animations around a "celebrating 10 years" caption. This is an original rebuild of the idea, with our own tiles and copy.

## Anatomy
- `.ik-anniversary-star-banner` - root, tokens, `data-ik-years`, `data-ik-per-year`
- `__row` (`--top`, `--bottom`) - the star strips, filled by the script
- `__star` (with `--b`, `--c`, `--pop`) - one flickering tile
- `__middle`, `__kicker`, `__caption`, `__years`, `__sub` - the text block
- `__controls`, `__btn` - the two buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-bg-dark` | banner pink and its bevel |
| `--ik-cell` | star tile and button background |
| `--ik-star-a`, `--ik-star-b`, `--ik-star-c` | the three colours each star cycles through |
| `--ik-caption`, `--ik-caption-shadow` | caption fill and outline |
| `--ik-font` | caption font |
| `--ik-star-size` | tile size |
| `--ik-flicker` | cycle time (1.2s to 3s; keep above 1s) |

Slots: the kicker, caption wording, sub line and the two data attributes.

## Behaviour
The script builds `years x per-year` stars in each row with a seeded random for timing offsets. "One more year" adds stars and bumps the number (up to 40), and the count is remembered in `localStorage` under `ik:anniversary-star-banner`. Reduced motion stops the flicker and the pop.

## Accessibility
The rows are decorative and hidden from assistive tech; the caption is an `h2`. Each tile changes on its own cycle of more than a second, so nothing flashes more than 3 times a second.

## Remix ideas
- Blue and silver for a "10 years of the webring" banner with snowflake tiles.
- Replace stars with tiny cakes or candles.
- Make the rows a ticker that scrolls sideways.
