# Stamp collection wall
Corkboard of perforated drawn stamps you stick on or peel off, plus a row of blinkie badges and a live count.

## What it is
The collector's page: a board of small hand-made stamps with punched edges, a few blinkie badges up top, and a counter of how many are stuck on. Greyed stamps are still missing from the collection.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [liedown1.neocities.org](https://liedown1.neocities.org/figures.html) - Plain headings (blinkies, stamps, itty bitty, bumperstickers, barriers, small gifs, large gifs) each followed by a run of inline images sorted by size and type.

## Anatomy
- `.ik-stamp-collection-wall` - root and tokens
- `__head`, `__title`, `__count`, `__intro` - heading
- `__blinkies` / `__blinkie` (`--1` to `--4`) - badge strip
- `__grid` / `__stamp` (`--1` to `--12`) - toggleable stamps with `__glyph`, `__cap`, `__val`; `data-got` marks the starting collection
- `__detail` and `__reset` - story line and clear button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand-font` | fonts |
| `--ik-board`, `--ik-ink` | board and text |
| `--ik-accent` | title and reset |
| `--ik-edge` | stamp paper border |
| `--ik-frame` | wooden frame |
| `--ik-perf` | perforation position |

Each numbered stamp modifier sets `--ik-s-bg` and `--ik-s-fg`, the stamp's own colours. Slots: title, intro, badges, stamp names, years and glyphs.

## Behaviour
Click a stamp to stick it on (colour) or peel it off (grey). Stuck stamps are stored as a list under `ik:stamp-collection-wall`. "Peel all off" clears everything. Blinkies pulse slowly; reduced motion stops that.

## Accessibility
Stamps are real buttons with `aria-pressed`; the count and the story line are polite live regions. Greyed stamps keep their text readable.

## Remix ideas
- Pixel-art stamps with a hard 1px dither and an 8-bit font.
- A gothic cabinet of curiosities with brass labels instead of perforations.
- A vaporwave sticker album where each stamp gets a holographic shimmer when collected.
