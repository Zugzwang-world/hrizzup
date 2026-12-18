# Table-era grid
A bordered-cell page grid imitating 90s table layouts with CSS grid.

## What it is
Before CSS layout, whole pages were nested HTML tables with `cellspacing`, bevelled cells and web-safe colours. This rebuilds the look with named grid areas (a logo spanning two columns, a nav that spans two rows) and none of the table markup. At 640px and below the cells stack.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [anlucas.neocities.org](https://anlucas.neocities.org/) - Welcome blurb in a single-cell table with fireplace gif.
- [bmh.neocities.org](https://bmh.neocities.org/) - Centred table page with seasonal header image linking home and a left column of image buttons with spacer GIFs.
- [combatbaby.neocities.org](https://combatbaby.neocities.org/) - Centred table layout with partner sites in a small table.
- [mental-labour.neocities.org](https://mental-labour.neocities.org/) - Table of three rows each holding a single centred image.
- [nuthead.neocities.org](https://nuthead.neocities.org/) - Page built as a one-cell table centring everything.

## Anatomy
- `.ik-table-era-grid` - root and token holder
- `__grid` - the grey outer "table"
- `__cell` plus a modifier per area: `--logo`, `--banner`, `--nav`, `--main`, `--scores`, `--side`, `--strip` (webring links, three 88x31 `__badge`s and a `__counter`), `--foot`
- `__cell-head` - the little coloured heading bar in each cell
- `__title`, `__hot`, `__small` - text bits

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-sans` | serif body and sans label fonts |
| `--ik-spacing` | gap between cells |
| `--ik-table-bg` | outer table colour |
| `--ik-cell-light`, `--ik-cell-dark` | cell bevel edges |
| `--ik-logo-bg`, `--ik-hot-bg`, `--ik-nav-bg`, `--ik-main-bg`, `--ik-side-bg` | cell colours |
| `--ik-ink` | text colour |

Slots: each cell's text; add or remove cells by editing `grid-template-areas`.

## Behaviour
Pure CSS. Nothing is stored and nothing moves.

## Accessibility
Content is not in a data table, so screen readers get ordinary landmarks and a sensible order. The nav links show a visible focus state. Colours are high contrast.

## Remix ideas
- A pastel "diary page" with soft borders and one cell per mood.
- Dark mode with neon cell borders, like a game cabinet menu.
- Make the cells draggable like a dashboard.
