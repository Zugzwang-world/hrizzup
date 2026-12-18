# Theme: 50s diner
A 1950s diner skin: cherry red and teal, checkerboard band, chrome stripe, menu-board updates with dotted price lines and a receipt counter.

## What it is
A roadside diner: cream walls, a cherry-red sign banner with a chrome stripe, a checkerboard nav rail with teal pill buttons, and boxes that look like menu cards with dotted price lines. Every theme in this set uses the same sample homepage skeleton (banner, five-link navigation, about box, three dated updates, a widgets column with status line, four badges and a visitor counter, and a footer), so you can lay them side by side and compare the skins.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-diner-retro` - root: the whole page shell, holds every token
- `__banner`
- `__title`
- `__tagline`
- `__nav`
- `__link`
- `__about`
- `__updates`
- `__list`
- `__item`
- `__date`
- `__status`
- `__badges`
- `__badge`
- `__counter`
- `__digits`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-size` | base text size |
| `--ik-pad` | page padding |
| `--ik-gap` | gap between boxes |
| `--ik-bg` | page background |
| `--ik-surface` | box and panel background |
| `--ik-text` | body text colour |
| `--ik-accent` | accent colour (current link, highlights) |
| `--ik-border` | border and rule colour |
| `--ik-head` | heading font stack |
| `--ik-body` | body font stack |
| `--ik-link` | link colour |
| `--ik-focus` | keyboard focus ring colour |
| `--ik-red` | cherry red |
| `--ik-teal` | diner teal |

Slots: site title and tagline, five navigation links, about text, three dated updates, status line, four badge labels, visitor count, footer line. A different theme is mostly different token values plus a few signature decorations in the CSS (checkerboard rail, chrome stripe, menu leaders, receipt).

## Behaviour
Pure HTML and CSS; there is no script and nothing is stored. Nothing moves.

## Accessibility
Headings, lists, a labelled `nav` and a labelled `aside`; the current page is marked with `aria-current`. All links take a visible focus ring, and text keeps at least 4.5:1 contrast. The layout becomes one column at narrow widths.

## Remix ideas
- A pastel milk-bar version in pink and mint with a jukebox column.
- Black-and-white checker with a single red accent for a barber-shop look.
- Add a scrolling "NOW SERVING" ticker above the footer.
