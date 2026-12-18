# Pagination (comic style)
First, Prev, Archive, Next and Latest buttons that flip through a webcomic drawn entirely in SVG.

## What it is
The webcomic reader bar. Five chunky buttons turn between six three-panel strips starring Gus the potato and Moth. First and Prev are disabled on page one, Next and Latest on the last; Archive opens a list of every strip by title. Left and right arrow keys flip too.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [altalenae.neocities.org](https://altalenae.neocities.org/) - Previous / 1/1 / Next control with arrow images beneath the updates.
- [frammyjammy.com](https://frammyjammy.com/) - Devlogs carousel with previous/next arrows.
- [humanfinny.neocities.org](https://humanfinny.neocities.org/) - Page navigators with a bracketed current page, plus 'Back to Directory' buttons.
- [miela583.neocities.org](https://miela583.neocities.org/) - 'View Older Posts >>' and 'View the Game Index >>' links with arrow convention.
- [tabf5.com](https://tabf5.com/museum) - Left and right SVG arrow buttons at the sides of the page on desktop to move between sections.

## Anatomy
- `.ik-pagination-comic-style` - root, with `data-ik-start` (page number to open)
- `__head`, `__title`, `__issue` - the masthead
- `__strip` - the three panels (`__panel` SVGs built by the script)
- `__caption` - "Page 4 of 6 - Title"
- `__nav` with five `__btn` buttons (`data-go` = first, prev, archive, next, last)
- `__archive` and `__entry` - the jump list

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-paper`, `--ik-ink` | page and line colours |
| `--ik-accent`, `--ik-accent-text` | title and Latest button |
| `--ik-btn`, `--ik-btn-dim` | button and disabled button |
| `--ik-panel-border` | gutter inside each panel |
| `--ik-focus` | focus outline |

Slots: the `PAGES` array at the top of script.js (title, then three panels of background colour, who is present, who speaks, and the lines). Swap `drawPanel` for real `<img>` elements to use scanned art.

## Behaviour
Renders the chosen page, enables or disables the buttons, slides the strip in, and remembers the last page in `localStorage` (`ik:pagination-comic-style`). Reduced motion removes the slide.

## Accessibility
All controls are real buttons; disabled ones are truly disabled. Each panel is an image with the dialogue as its label, the caption sits in a polite live region, and the archive toggle uses `aria-expanded`.

## Remix ideas
- Sepia manga page with right-to-left buttons.
- Single-panel daily gag with a calendar archive.
- Pixel-art comic with chunky 8-bit arrows.
