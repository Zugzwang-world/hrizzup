# Torn paper edge
Page sections cut with ragged torn edges and a pale fibre rim, in three papers.

## What it is
A zine-style page: each section is a sheet of paper whose top or bottom is torn, with a lighter rim where the paper fibres show, and the sheets overlap with a soft shadow. Cream, kraft and ruled notebook paper are included.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-torn-paper-edge` - root and tokens
- `__band` (`--cream`, `--kraft`, `--ruled`) - one sheet; carries the drop shadow
- `__paper` - the outer clip (the fibre rim colour shows here)
- `__inner` - the paper itself, clipped a few pixels inside the outer shape
- content: `__kicker`, `__title`, `__heading`, `__text`, `__list`, `__sign`

## Customise
| Token | Controls |
|---|---|
| `--ik-cream`, `--ik-kraft`, `--ik-ruled` | the three papers |
| `--ik-fibre` | the rim along each tear |
| `--ik-ink`, `--ik-accent` | text and highlight colours |
| `--ik-line`, `--ik-margin` | notebook rules |
| `--ik-shadow` | shadow under sheets |
| `--ik-font` | body font |

Slots: any heading and text. To make a new tear, write a new `polygon()` of ragged points along the top or bottom and use it for the band's `__paper` and (about 5px lower) `__inner` rules at the end of the stylesheet.

## Behaviour
Pure CSS clip paths; no script and no motion.

## Accessibility
Nothing decorative is exposed to assistive tech. Text on every paper is dark on light at high contrast; links have visible focus and the current page link is marked.

## Remix ideas
- Dark charcoal sheets with white chalk-torn edges for a gig poster page.
- Pastel sheets with scalloped "deckle" edges for a stationery blog.
- A single torn strip as the divider between header and content.
