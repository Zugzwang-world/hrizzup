# Icon and blurb sidebar
A left column of ten page links, each with a round line icon, a lowercase label and a one-line description, beside a content panel.

## What it is
A sidebar where every door has a sign. Ten links (about, music, updates, files, blog, cool sites, guestbook, contact, home, splash) each show an icon, a small lowercase title and a line explaining what is behind it. Choosing one lights it and changes the panel beside it.

## Seen on
- [14-4ml.net](https://14-4ml.net/home.html): a left column of ten items with an icon, label and short description.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-icon-blurb-sidebar` - root; `__banner` with `__logo` and `__tag`
- `__nav` and `__list` - the column; `__item` - a link (`aria-current="page"` when active)
- `__icon` (inline SVG), `__text`, `__label`, `__blurb` - the parts of an item
- `__main` - the panel: `__heading`, `__lead`, paragraphs and `__stamp`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | label and description fonts |
| `--ik-bg`, `--ik-panel` | page and sidebar backgrounds |
| `--ik-ink`, `--ik-dim` | main and description text |
| `--ik-pink`, `--ik-lime` | the two accent colours |
| `--ik-line` | dotted dividers |
| `--ik-speed` | hover slide time |

Slots: banner text, each item's label, blurb (`data-blurb`) and icon, and the panel copy in the `COPY` table.

## Behaviour
Clicking an item (demo only) marks it current and swaps the panel's heading, lead line and first paragraph. Hover nudges the item right and shows a pink edge. Nothing is stored. Reduced motion removes the slide.

## Accessibility
Plain links in a list inside a labelled `nav`; the active page has `aria-current`; the panel is `aria-live="polite"`. Icons are `aria-hidden`. Description text is light on dark at over 4.5:1. The column stacks above the content at narrow widths.

## Remix ideas
- A cream notebook version with pencil-drawn icons.
- A window-pane version where each item is a tiny desktop folder.
- A pastel kawaii sidebar with sticker icons and bouncy hovers.
