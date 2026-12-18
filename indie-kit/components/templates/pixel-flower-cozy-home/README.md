# Pixel flower cozy homepage
A mossy pixel-art personal homepage: one column of sections hung with pixel flowers.

## What it is
A warm, handmade home page for a hobbyist game maker. All art is generated pixel grids drawn as crisp inline SVG: a hanging-flower divider, a tree stump, character stamps (cat, mushroom, slime, stump), four recolourable slimes, small chip icons and eight tiny landscape "photos". It has a stamp-and-slime row, an about card with identity chips, a status feed you can add to, and a masonry gallery with a lightbox.

## Seen on
[zhongvie.neocities.org](https://zhongvie.neocities.org): borrows the structure and mood of a pixel-art personal page (single column, hanging flower dividers, stump by the intro, character stamps and slimes, identity chips, a masonry gallery shown as a test, about sections, a status feed). Everything here is invented.

## Anatomy
1. `__header` (`__title`, `__nav`) - title and nav
2. `__hang` - `divider-pixel-set`
3. `__intro` with `__stump` - `about-me-card` (Site introduction)
4. `__stamps` (`__stamplist`, `__slimes`) - `stamps-99x56-set`
5. `__hang`
6. `__about` with `__chips` - `about-me-card` (About the webmaster) and `userbox-set`
7. `__status` with `__feed` and `__post` - `status-mood-widget`
8. `__hang`
9. `__gallery` with `__masonry` and `__lightbox` - `masonry-gallery`
10. `__hang`, then `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-page-bg-2` | the checker page |
| `--ik-surface` | panels |
| `--ik-text` | body text |
| `--ik-accent`, `--ik-accent-2` | green and berry accents |
| `--ik-border` | pixel borders |
| `--ik-leaf`, `--ik-vine`, `--ik-petal`, `--ik-petal-2` | the flower divider colours |
| `--ik-slime` | slime body (set per slime with the `--green`, `--pink`, `--blue`, `--yellow` classes) |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: names and text, chips, feed lines, gallery captions. Pixel art lives in `<symbol>` elements and inline SVG rects, so recolour by editing their `fill` values or tokens.

## Behaviour
Slimes squish idly and jump when booped. Your own status lines are saved in `localStorage` (`ik:pixel-flower-cozy-home`, at most four). Gallery pictures open in a native modal dialog; arrow keys and the buttons move between them, Esc or the backdrop closes it.

## Accessibility
Native dialog, real buttons and labels; decorative pixel art is `aria-hidden`; slime animation stops under reduced motion.

## Remix ideas
- Autumn version: orange vines, leaf dividers, acorn chips.
- Underwater: kelp hanging instead of flowers, fish stamps, a bubble status feed.
- Turn the masonry test into a real portfolio with filter chips.
