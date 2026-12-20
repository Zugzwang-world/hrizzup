# Lace and ribbon dividers
Five soft stationery dividers - scalloped lace, eyelet, satin bow, picot trim and a daisy chain.

## What it is
Section breaks that look like trim sewn onto a letter. Lace patterns are SVG masks repeated across the width; the bow is a satin ribbon with a bow drawn in the middle. Choose one with a modifier class.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [dreamy.neocities.org](https://dreamy.neocities.org/) - Lace overlays and butterfly dividers and tiles drawn from a coordinated asset set.
- [starry-knight.neocities.org](https://starry-knight.neocities.org/) - Three lily-of-the-valley divider graphics.
- [braigwen.neocities.org](https://braigwen.neocities.org/) - Blue floral GIF dividers top and bottom.
- [gyarutobii.neocities.org](https://gyarutobii.neocities.org/) - Pink rose divider flanking the tagline.

## Anatomy
- `.ik-divider-lace-ribbon` - the separator `div`; holds the tokens
- `--scallop` (default), `--eyelet`, `--picot`, `--daisy` - repeating lace masks
- `--bow` - ribbon lines plus a `::before` bow
- `__letter`, `__title`, `__text`, `__note` - demo copy only

## Customise
| Token | Controls |
|---|---|
| `--ik-ink` | lace or ribbon colour |
| `--ik-ink-2` | ribbon edge and bow colour |
| `--ik-shape` | mask tile (inline SVG) |
| `--ik-tile-w`, `--ik-tile-h` | size of one repeat; also the height of the divider |
| `--ik-width` | how wide the divider is |
| `--ik-gap` | space above and below |

Slots: none. Swap `--ik-shape` for your own tile to make new trims.

## Behaviour
No script, no motion.

## Accessibility
Each divider has `role="separator"` and no text; nothing is focusable. Colour carries no meaning.

## Remix ideas
- Black lace on a dark gothic letter, with a deep red satin bow.
- Baby-blue gingham ribbon with tiny stars for a nursery blog.
- Cut-paper doily edge in cream on kraft-paper brown.
