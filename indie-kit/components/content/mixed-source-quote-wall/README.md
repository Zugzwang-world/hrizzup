# Mixed source quote wall
A chalkboard-and-corkboard wall of ten short quotes from books, strangers and family, some of them jokes, with a source filter and a "pick one" button.

## What it is
Ten pinned cards, each a short quote with an attribution, drawn from deliberately varied places (invented books, an overheard bus-stop man, a tea towel). Filter by kind, or let it pick one at random and lift it off the board.

## Seen on
Observed on [twelvemen.neocities.org](https://twelvemen.neocities.org/), which shows about ten short quotes from varied sources with attributions, some of them jokes. This component is an original rebuild of the idea; every quote and name here is invented.

## Anatomy
- `.ik-mixed-source-quote-wall` - root chalkboard
- `__head`, `__title`, `__bar` - title and controls
- `__filters` and `__filter` - source buttons (`data-ik-filter`)
- `__pick` - random pick button
- `__wall` and `__card` - the pinned cards (`data-ik-kind`), each a `blockquote` with `footer` and `cite`
- `__card--picked` - the highlighted card

## Customise
| Token | Controls |
|---|---|
| `--ik-board` | chalkboard colour |
| `--ik-chalk` | chalk text colour |
| `--ik-frame` | wooden frame |
| `--ik-card`, `--ik-card-ink` | card paper and text |
| `--ik-pin` | drawing pin |
| `--ik-hi` | highlight for the picked card |
| `--ik-hand`, `--ik-serif` | board and quote fonts |

Slots: each card's quote, attribution and `data-ik-kind`; add or remove cards freely.

## Behaviour
Filters hide cards by kind. "Pick one for me" chooses a random visible card (never the same one twice in a row), highlights it and moves focus to it. Nothing is stored. Cards ease into place; with reduced motion they snap.

## Accessibility
Each quote is a real `blockquote` with a `footer` attribution. Buttons use `aria-pressed`; the picked card receives focus so screen reader users hear it. Dark text on cream and chalk on dark green both pass 4.5:1.

## Remix ideas
- A fridge door with magnet-letter titles and photo-strip cards.
- A library due-date card wall with typewriter text.
- A night-sky constellation where each quote is a star you tap.
