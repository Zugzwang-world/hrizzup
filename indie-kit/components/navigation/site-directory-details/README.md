# Collapsible site directory
A card-catalogue cabinet of drawers made from details and summary: brass labels, page counts, index-card links and open or close all.

## What it is
A sitemap that folds away. Each section is a wooden drawer built from a native `details` element; its `summary` is the brass-rimmed label with a page count. Open one and the pages show as index cards. One drawer holds a nested drawer.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [keysklubhouse.com](https://keysklubhouse.com/index2.html) - Two large nested link menus grouped into personal, art, graphics, collectibles and virtual items, plus sitemap.
- [solflo.neocities.org](https://solflo.neocities.org/) - Collapsible sections using details tags (mentioned).

## Anatomy
- `.ik-site-directory-details` - root `nav` (the cabinet)
- `__head`, `__title`, `__sub`, `__tools`, `__btn` - heading and the Open all / Close all buttons (`data-ik-action="open"` or `"close"`)
- `__cabinet` - holds the drawers
- `__drawer` - a `details`; `--inner` is a nested one
- `__summary` with `__label` and `__count`
- `__cards` and `__card` - the page links

## Customise
| Token | Controls |
|---|---|
| `--ik-wood`, `--ik-wood-dark`, `--ik-wood-light` | cabinet wood |
| `--ik-brass`, `--ik-brass-dark` | handles and label rims |
| `--ik-card`, `--ik-ink` | cards and text |
| `--ik-accent` | margin line, counts |
| `--ik-font`, `--ik-label-font` | fonts |
| `--ik-open-time` | reveal time |

Slots: add `details` blocks or cards; add `open` to start a drawer open.

## Behaviour
The folding is pure HTML. The script only adds the open/close-all buttons and marks the clicked card as the current page (demo links go nowhere). Nothing is stored. Reduced motion removes the small slide as cards appear. To keep only one drawer open at a time, give all drawers the same `name` attribute.

## Accessibility
`details` and `summary` are announced as expandable and work with Enter or Space. Focus rings are white on the dark wood. The current page uses `aria-current` and a text note, not colour alone.

## Remix ideas
- A mossy garden-shed noticeboard where each drawer is a seed packet.
- A terminal file-tree with `+` and `-` markers and monospaced indentation.
- Pastel kawaii folders with tabs that peek out in different colours.
