# Paper scrapbook with button wall
A paper-textured writer-artist home page with a very big wall of friend buttons.

## What it is
Stacked sections on speckled paper: a banner, a welcome note, a side menu, a dated update log, link boxes, a taped-on shoutout corner and 132 small 88x31 buttons you can filter by name, then a ring bar.

## Seen on
[artivadar.neocities.org](https://artivadar.neocities.org): borrows the structure and mood only. Every name, line of text and picture here is invented.

## Anatomy
1. `__banner` - title and tagline (kit pattern: paper-patterns-set for the surface)
2. `__nav` - page list (sidebar-link-boxes)
3. `__welcome` - intro note
4. `__updates` - dated log with inline links (changelog-update-log)
5. `__links` - big link boxes (sidebar-link-boxes)
6. `__shouts` - shoutout corner (shoutout-corner)
7. `__wall` - 132 `__btn` buttons with filter (button-wall-88x31)
8. `__ring` - arrows and a no-AI ring card (webring-nav-bar)
9. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface`, `--ik-text` | paper and ink |
| `--ik-accent`, `--ik-accent-2`, `--ik-border` | headings, links, outlines |
| `--ik-heading-font`, `--ik-body-font`, `--ik-hand` | fonts |
| `--ik-fibre` | paper speckle |

Slots: button list items, update entries, shoutouts, ring names in `script.js`.

## Behaviour
Typing in the filter hides buttons whose text does not match and updates the count. The ring arrows cycle invented names. Nothing is stored. Reduced motion stops the doodles.

## Accessibility
Labelled search field, polite count, current page marked, visible focus, no flashing.

## Remix ideas
- Blueprint paper with white pencil lines.
- Swap the wall for pixel-art stickers.
- A dark-mode version on black card with chalk accents.
