# Navbar folder tabs
Manila-folder tabs whose active tab is joined to the page below, switching real content panels.

## What it is
A row of file-folder tabs above a ruled page. The selected tab rises, takes the page's colour and merges with it; the others sit lower and darker. Clicking or using the arrow keys swaps the page content. Remembers the last tab.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [itinerae.shop](https://itinerae.shop/) - Five tab buttons with muffin icons jumping to anchors.
- [unicodeangel.neocities.org](https://unicodeangel.neocities.org/) - Vertical nav table: HOME, INFO, BLOG, LINKS, CACHE.

## Anatomy
- `.ik-navbar-folder-tabs` - root, holds tokens
- `__tabs` - the tablist row
- `__tab` - one tab button (`role="tab"`, `aria-selected`)
- `__page` - the folder page the tabs attach to
- `__panel` - one tabpanel per tab; `__note` is an optional handwritten aside

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | page font |
| `--ik-folder` | folder and active tab colour |
| `--ik-folder-edge` | outline colour |
| `--ik-tab-idle` | inactive tab colour |
| `--ik-tab-text` | tab label colour |
| `--ik-ink` | body text colour |
| `--ik-note` | handwritten note colour |
| `--ik-focus` | focus ring |
| `--ik-tab-speed` | tab rise speed |
| `--ik-card` | packet card background |

Slots: tab labels, panel headings and text. Keep each tab's `aria-controls` matched to its panel `id`.

## Behaviour
The script toggles `aria-selected`, roving `tabindex` and the `hidden` attribute of the panels. Arrow keys, Home and End move between tabs. The chosen tab is stored in `localStorage` under `ik:navbar-folder-tabs:<n>`. Reduced motion removes the tab rise transition.

## Accessibility
Standard tabs pattern: tablist, tab, tabpanel, arrow-key support, visible focus ring. Without JavaScript only the first panel shows.

## Remix ideas
- Index-card dividers in pastel colours for a recipe box.
- Dark terminal windows with `[ tab ]` labels.
- Ring-binder tabs down the right edge.
