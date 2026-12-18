# Theme: BBS ANSI art
A dial-up bulletin board skin: black screen, sixteen-colour ANSI palette, double-line boxes, shaded block gradients and a status bar.

## What it is
A dial-up BBS login screen: monospace text on black, boxes drawn with double lines, a gradient bar made of shade blocks, an inverse-video menu and a blue status bar with a blinking cursor. Every theme in this set uses the same sample homepage skeleton (banner, five-link navigation, about box, three dated updates, a widgets column with status line, four badges and a visitor counter, and a footer), so you can lay them side by side and compare the skins.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-bbs-ansi` - root: the whole page shell, holds every token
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
| `--ik-magenta` | title shadow colour |
| `--ik-bar` | status bar colour |

Slots: site title and tagline, five navigation links, about text, three dated updates, status line, four badge labels, visitor count, footer line. A different theme is mostly different token values plus a few signature decorations in the CSS (shade-block bars, double borders, inverse menu, cursor).

## Behaviour
Pure HTML and CSS; there is no script and nothing is stored. The footer cursor blinks about once a second. With reduced motion it holds still.

## Accessibility
Headings, lists, a labelled `nav` and a labelled `aside`; the current page is marked with `aria-current`. All links take a visible focus ring, and text keeps at least 4.5:1 contrast. The layout becomes one column at narrow widths.

## Remix ideas
- Amber phosphor monochrome with a slight screen glow.
- A pastel "ANSI cutie" board with pink and mint instead of the harsh palette.
- Add a modem-handshake line that types itself out on load.
