# Key-rabbit-latte update feed
A years-long updates feed where each entry has a pixel icon, a bold bracketed date and a note, with the icons taking turns.

## What it is
A cosy changelog: newest first, one entry per row, each led by a tiny 8x8 pixel icon (key, rabbit, latte, shortcake) and a bracketed bold date, with dashed rules between entries. The icons are inline SVG symbols defined once at the top and reused with `<use>`.

## Seen on
[cloverbell.neocities.org](https://cloverbell.neocities.org/): an updates feed from 2021 to 2025 with an icon, a bracketed bold date and a note per entry, icons cycling through four. Ours is an original rebuild of the idea, with our own pixel art and wording.

## Anatomy
- `.ik-key-rabbit-latte-update-feed` - root `section`, holds the tokens
- `__defs` - hidden SVG holding the icon `symbol`s
- `__title` and `__foot` - header and footer bars
- `__list` and `__item` - the ordered list and each entry
- `__icon` - the boxed pixel icon (`<use href="#ik-krl-...">`)
- `__text` with `__date` - the note and its bracketed date

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body typeface |
| `--ik-bg`, `--ik-title-bg` | panel and bar colours |
| `--ik-border`, `--ik-rule` | frame and separators |
| `--ik-text`, `--ik-date`, `--ik-link` | text colours |
| `--ik-icon-size` | icon box size |

Slots: each entry's icon (pick a symbol id), date, note and links. To add an icon, add a new `symbol` of rects on an 8x8 grid.

## Behaviour
No script. CSS tilts an icon when its row is hovered; reduced motion removes that.

## Accessibility
Ordered list with a labelled heading, dates as readable text, decorative icons `aria-hidden`, visible link focus.

## Remix ideas
- Swap the pixel icons for tiny moons and stars for a night-diary feed.
- Make dates the left column of a two-column table with monospace years.
- Add a year divider heading between 2024 and 2025 entries.
