# Arrow pager with page counter
A comic-page viewer with chunky Previous and Next arrow buttons around a live "page / total" counter; arrow keys work too.

## What it is
The little control a webcomic or update page puts at the bottom: arrow, "2 / 4", arrow. The demo wraps it around a four-page comic drawn in inline SVG, so the pager visibly does something. Buttons grey out at the first and last page.

## Seen on
[altalenae.neocities.org](https://altalenae.neocities.org/): a Previous, page-count, Next control with arrow images under the updates. Ours is an original rebuild of the idea, with our own arrows and comic.

## Anatomy
- `.ik-arrow-pager-comic-counter` - root `section`, holds the tokens and `data-ik-start`
- `__pages` and `__page` - the live region and each page (`data-ik-page`); hidden unless current
- `__pager` - the `nav` with the controls
- `__btn` and `__arrow` - Previous and Next (`data-ik-dir` is -1 or 1) with inline SVG arrows
- `__count` - the "now / total" pill (`data-ik-now`, `data-ik-total`)

## Customise
| Token | Controls |
|---|---|
| `--ik-ink`, `--ik-paper` | outlines, text and panel colour |
| `--ik-btn-bg`, `--ik-btn-color` | arrow buttons |
| `--ik-btn-disabled` | button at first or last page |
| `--ik-count-bg`, `--ik-count-color` | counter pill |
| `--ik-slide-time` | page-change animation |
| `--ik-font` | button and caption font |

Slots: add or remove `figure[data-ik-page]` elements; the total updates itself.

## Behaviour
The script shows one page at a time, updates the counter and disables the end buttons. Left and right arrow keys also turn the page. The last page seen is remembered in `localStorage` under `ik:arrow-pager-comic-counter`. Reduced motion removes the slide-in.

## Accessibility
Native buttons with text labels (hidden visually on very narrow screens, still read aloud), a polite live region, visible focus and a text counter. The comic art has descriptive labels.

## Remix ideas
- Use a first and last button too, plus a jump-to-page select.
- Turn the arrows into pixel-art hands pointing, for a visual-novel archive.
- Replace the comic with a photo set and style the pager like film-camera controls.
