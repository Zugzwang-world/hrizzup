# Theme: teletext blocks
A teletext skin: black screen, eight loud block colours, capitals, coloured fastext navigation and page-number headers.

## What it is
A teletext page: a flat black screen where every box is a solid colour block with chunky capitals, a page-number header line and four-colour fastext buttons for navigation. Every theme in this set uses the same sample homepage skeleton (banner, five-link navigation, about box, three dated updates, a widgets column with status line, four badges and a visitor counter, and a footer), so you can lay them side by side and compare the skins.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-teletext` - root: the whole page shell, holds every token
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
| `--ik-red` | first fastext block |
| `--ik-green` | second fastext block |
| `--ik-blue` | title block colour |
| `--ik-magenta` | fifth fastext block and footer bar |

Slots: site title and tagline, five navigation links, about text, three dated updates, status line, four badge labels, visitor count, footer line. A different theme is mostly different token values plus a few signature decorations in the CSS (page header line, solid colour bars, fastext colours).

## Behaviour
Pure HTML and CSS; there is no script and nothing is stored. Nothing moves.

## Accessibility
Headings, lists, a labelled `nav` and a labelled `aside`; the current page is marked with `aria-current`. All links take a visible focus ring, and text keeps at least 4.5:1 contrast. The layout becomes one column at narrow widths.

## Remix ideas
- A pastel "news from the seaside" teletext for a pier-themed page.
- Swap blocks for amber-on-black to make it a ticker-tape terminal.
- Add a clock in the header line and a rotating sub-page indicator.
