# Theme: forum skin
A message-board skin: blue gradient header, tab-strip navigation, table-style boxes with striped rows and a tiny board-software footer.

## What it is
A phpBB-era message board skin: boxes look like forum tables with gradient heading bars and alternating rows, and the navigation is a row of tabs under a blue masthead. Every theme in this set uses the same sample homepage skeleton (banner, five-link navigation, about box, three dated updates, a widgets column with status line, four badges and a visitor counter, and a footer), so you can lay them side by side and compare the skins.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-old-forum` - root: the whole page shell, holds every token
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

- `.ik-theme-old-forum__post`: a pinned post card, poster column (CSS-drawn avatar, rank, post count) beside the message and a dotted signature line.
- `.ik-theme-old-forum__button`: the bevelled orange "Post new topic" button.
- Topic rows carry a small CSS folder icon.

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
| `--ik-bar` | dark header and heading-bar colour |

Slots: site title and tagline, five navigation links, about text, three dated updates, status line, four badge labels, visitor count, footer line. A different theme is mostly different token values plus a few signature decorations in the CSS (gradient bars, striped rows, tab strip).

## Behaviour
Pure HTML and CSS; there is no script and nothing is stored. Nothing moves.

## Accessibility
Headings, lists, a labelled `nav` and a labelled `aside`; the current page is marked with `aria-current`. All links take a visible focus ring, and text keeps at least 4.5:1 contrast. The layout becomes one column at narrow widths.

## Remix ideas
- A dark-mode board in charcoal and orange, like a gaming clan forum.
- Pink and white "girls only" board with heart-shaped bullets.
- A green monospaced board for a hacker-ish programming club.
