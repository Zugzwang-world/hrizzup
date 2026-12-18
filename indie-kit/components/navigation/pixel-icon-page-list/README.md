# Pixel icon page list
A long scrolling list of sixteen hand-pixelled icons, each beside a label, with a you-are-here postcard that follows the choice.

## What it is
A site menu for a very personal website: one icon per room, one room per row. The icons are 8 by 8 pixel bitmaps drawn by the script as tiny inline SVGs, so there are no image files. Picking a row marks it current and updates the postcard beside it.

## Seen on
- [caramelfevers.neocities.org](https://caramelfevers.neocities.org/home): a tall list of small pixel icons with labels, linking to many sub-pages.

Ours is an original rebuild of the idea, with our own icons, names and copy.

## Anatomy
- `.ik-pixel-icon-page-list` - root and tokens
- `__nav`, `__title`, `__list` - the framed panel, its heading and the scrolling list
- `__list a` - one row; the script puts a `__icon` SVG in front of the label (pixels use `__px-o`, `__px-w`, `__px-a`, `__px-b`)
- `__card`, `__big`, `__stamp`, `__here`, `__blurb`, `__hint` - the tilted postcard; the script draws the current room's icon large inside `__big`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of labels and headings |
| `--ik-paper`, `--ik-ink` | panel background and text |
| `--ik-accent`, `--ik-accent-soft` | highlight, shadow and hover colours |
| `--ik-line` | borders and icon outlines |
| `--ik-icon-size` | icon size |
| `--ik-row-gap` | row spacing |
| `--ik-wiggle` | hop duration |

Slots: each link's text, `data-ik-icon` (one of home, sofa, pencil, shirt, moon, note, tree, ball, book, paw, frame, heart, pad, cup, face, mail) and `data-ik-blurb`. New icons are eight strings in the `ART` table in script.js.

## Behaviour
Builds the icons on load, then moves `aria-current` and the postcard text on click. Links use `href="#"`; replace them with real pages and drop the click handler. Nothing is stored. The icons hop on hover; reduced motion turns that off.

## Accessibility
Real links in a list; focus ring is visible; the current page is exposed with `aria-current="page"`; icons are decorative and hidden; the postcard is a polite live region.

## Remix ideas
- A dark terminal version with monochrome green icons and a blinking block cursor on the current row.
- Sticker-book style: each row a die-cut sticker with a white border, rotated a few degrees.
- Horizontal icon bar for a footer, keeping the same bitmaps, with the labels under the icons.
