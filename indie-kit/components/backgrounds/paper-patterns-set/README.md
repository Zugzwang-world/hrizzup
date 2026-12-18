# Paper patterns set
Three pure-CSS paper backgrounds: graph paper, ruled notebook paper with punched holes, and a blueprint grid.

## What it is
A family of stationery backdrops made only from stacked `linear-gradient`s. Each sheet is a full-bleed section with a small sample card on top to show that text stays readable.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [artivadar.neocities.org](https://artivadar.neocities.org/) - Paper image used as section background and divider.

## Anatomy
- `.ik-paper-patterns-set` - root of every sheet; holds the tokens
- `--graph`, `--lined`, `--blueprint` - variant modifiers that draw the pattern
- `__tab` - small label at the top edge
- `__card` - the sample content card, with `__title`, `__plot`, `__list`, `__note`
- `__block` - the title block used on the blueprint card

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | sheet colour |
| `--ik-ink` | text and drawing colour |
| `--ik-line`, `--ik-line-strong` | fine and heavy rules |
| `--ik-accent` | margin line, plot line |
| `--ik-card-bg` | sample card background |
| `--ik-cell` | spacing of the grid or ruling |
| `--ik-font` | body font |

Slots: card text, and which variant class a section wears. Use one variant alone as a page background by putting it on `<body>`'s wrapper.

## Behaviour
No script. The pattern is background gradients only, so it scales with any size. Nothing animates.

## Accessibility
Cards have opaque backgrounds, so text keeps at least 4.5:1 contrast whatever the pattern behind. The SVG sketches carry short `aria-label`s.

## Remix ideas
- Pastel hearts-and-dots scrapbook paper with washi-tape corners on the cards.
- Dark chalkboard variant with faint chalk dust and ruled staff lines for music.
- Isometric dot-grid sheet for a game designer's sketchbook.
