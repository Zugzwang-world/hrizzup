# Theme: cyber vector hearts
A y2k cyber skin: black screen, chrome-gradient lettering, inline-SVG metal hearts and spikes, chamfered panels and hot-red accents.

## What it is
Black screen, silver chrome lettering, a vector banner with metal hearts, thorn shapes and four-point sparkles drawn in inline SVG, chamfered panels with silver outlines, and hot-red active states. Every theme in this set uses the same sample homepage skeleton (banner, five-link navigation, about box, three dated updates, a widgets column with status line, four badges and a visitor counter, and a footer), so you can lay them side by side and compare the skins.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-cyber-vector` - root: the whole page shell, holds every token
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
| `--ik-chrome-a` | chrome highlight |
| `--ik-chrome-b` | chrome shadow |

Slots: site title and tagline, five navigation links, about text, three dated updates, status line, four badge labels, visitor count, footer line. A different theme is mostly different token values plus a few signature decorations in the CSS (SVG hearts and thorns, chrome text, chamfered clip-paths).

## Behaviour
Pure HTML and CSS; there is no script and nothing is stored. Nothing moves.

## Accessibility
Headings, lists, a labelled `nav` and a labelled `aside`; the current page is marked with `aria-current`. All links take a visible focus ring, and text keeps at least 4.5:1 contrast. The layout becomes one column at narrow widths.

## Remix ideas
- Pastel chrome in baby pink and lilac with bubble stars.
- Gold-and-black gothic version with filigree thorns.
- Swap hearts for a metal butterfly and add a slow sparkle twinkle.
