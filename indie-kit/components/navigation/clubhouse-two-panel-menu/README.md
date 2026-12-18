# Clubhouse two-panel menu
Two big side-by-side panels of nested link menus grouped into personal, art, graphics, collectibles and virtual items, with a flattened A-Z sitemap.

## What it is
A site directory for a site that has grown a lot of rooms. Instead of a thin menu bar, the whole menu is the page: two coloured panels, five folding groups, links nested a level or two deep, and a sitemap that lists every page alphabetically.

## Seen on
- [keysklubhouse.com](https://keysklubhouse.com/index2.html): two large nested link menus grouped into personal, art, graphics, collectibles and virtual items, plus a sitemap.

Ours is an original rebuild of the idea, with our own club, names and toy-box look.

## Anatomy
- `.ik-clubhouse-two-panel-menu` - root (a `nav`) and tokens
- `__banner` - title strip
- `__panels`, `__panel--left`, `__panel--right` - the two columns
- `__group`, `__toggle`, `__list` - a folding group, its heading button and its links (nested `ul`s inside)
- `__foot`, `__sitemap-btn`, `__all`, `__sitemap`, `__sitemap-list` - footer buttons and the A-Z list

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | text and heading fonts |
| `--ik-paper`, `--ik-ink`, `--ik-line` | surface, text, borders |
| `--ik-left`, `--ik-right` | the two panel accent colours |
| `--ik-sun` | banner and footer |
| `--ik-link` | link colour |

Slots: banner text, group headings, any depth of nested links, footer button labels.

## Behaviour
Each heading button folds its group. "Fold all doors" folds or opens every group at once. The script builds the sitemap from the links already in the page, sorted and de-duplicated, so it never goes out of date. Nothing is stored. Reduced motion stops the arrow turning.

## Accessibility
Headings contain real buttons with `aria-expanded`; folded lists use the `hidden` attribute so they leave the tab order; the sitemap region is hidden when closed; contrast is dark ink on light panels.

## Remix ideas
- A single wide panel in a quiet library-index style with Roman numeral groups.
- Dark mode with neon panel headings for a cyber site.
- Three panels on a wide screen for a site with more categories, keeping the sitemap button.
