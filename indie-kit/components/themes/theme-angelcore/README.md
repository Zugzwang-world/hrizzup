# Theme: angelcore
An angelcore skin: pearl-white clouds, pale sky blue, gold halo and feather wings around a serif italic title, gentle floating motion.

## What it is
Soft white and sky blue with cloud puffs, a golden halo floating above the title with little feathered wings either side, arch-topped boxes and sparkle separators. Every theme in this set uses the same sample homepage skeleton (banner, five-link navigation, about box, three dated updates, a widgets column with status line, four badges and a visitor counter, and a footer), so you can lay them side by side and compare the skins.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-angelcore` - root: the whole page shell, holds every token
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
| `--ik-gold` | halo and ornament gold |

Slots: site title and tagline, five navigation links, about text, three dated updates, status line, four badge labels, visitor count, footer line. A different theme is mostly different token values plus a few signature decorations in the CSS (halo, wing shapes, cloud background, arch boxes).

## Behaviour
Pure HTML and CSS; there is no script and nothing is stored. The halo drifts up and down very slowly. With reduced motion it holds still.

## Accessibility
Headings, lists, a labelled `nav` and a labelled `aside`; the current page is marked with `aria-current`. All links take a visible focus ring, and text keeps at least 4.5:1 contrast. The layout becomes one column at narrow widths.

## Remix ideas
- A midnight version: navy sky, silver halo, star dust.
- Rose-quartz pinks with a lace border for a "soft girl" shrine.
- Add a slow drifting feather animation behind the content.
