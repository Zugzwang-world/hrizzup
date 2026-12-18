# Pixel icon list hub (home page)
A warm, cluttered single-column home page with a long pixel-icon link list, a to-do, updates, pic of the month and a neighbour spotlight.

## What it is
A starter home page for a cosy personal site. Everything is invented sample content: replace the burrow, the cat and the links with your own. Icons are 8x8 pixel bitmaps written as text in `script.js`, so you can redraw them.

## Seen on
[caramelfevers.neocities.org](https://caramelfevers.neocities.org): borrows its structure and mood only (one column, a long icon list, a public to-do, updates, a monthly photo, a neighbour box). Every word and picture here is our own.

## Anatomy
1. `__header` - welcome heading and tagline (kit pattern: `decorated-unicode-headings`)
2. `__nav` - 19 icon links, current page marked (`icon-button-nav`)
3. `__todo` - tickable wish list (`todo-list`)
4. `__updates` - dated, newest first (`changelog-update-log`)
5. `__pic` - pic of the month and album thumbnail (`pic-of-the-month`)
6. `__spotlight` - neighbour owl box with next and close (`neighbours-affiliates-list`)
7. `__guestbook` - link to the guestbook (`guestbook-classic`)
8. `__footer` - sign-off

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, links, hover and dots |
| `--ik-border`, `--ik-pixel` | box edges and step size |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-icon-ink`, `--ik-icon-accent`, `--ik-icon-light` | the three icon colours |

Slots: the title, tagline, each link (`data-ik-icon` picks an icon from `ICONS`), to-do items, updates, the photo SVG and the neighbours.

## Behaviour
The script draws the icons, remembers ticked to-do items in `localStorage` (`ik:pixel-icon-list-hub:todo`), cycles the neighbours and lets the x put the owl to bed. Reduced motion stops the owl's bob.

## Accessibility
Real links and buttons with visible focus, a labelled checkbox list, `aria-current` on the current page, decorative icons hidden from screen readers.

## Remix ideas
- Blue-and-white winter palette with snowflake icons.
- Swap the bitmaps for a set of fruit and make the title a sticker.
- Turn the owl box into a rotating "site of the day" with a tiny countdown.
