# Site views ledger
A brass-plated "Site Views" ledger with a big tally, a week of bars and a shy mode that hides the numbers.

## What it is
A visitor stats box styled as an old accounting ledger. The label plate sits on top, the total counts up, a seven-day bar chart grows below it, and a button blurs the numbers away for people who want the label without the figures.

## Seen on
[hellokittyminigun.neocities.org](https://hellokittyminigun.neocities.org/): a "Site Views" label for a counter whose value was not visible in the capture. Ours is an original rebuild of the idea, with the numbers filled in and optional to hide.

## Anatomy
- `.ik-site-views-ledger` - root, tokens and `data-ik-*` settings
- `__plate`, `__label`, `__stamp` - the brass header
- `__total` (`__sr` for screen readers, `__digits` for the show) - the big number
- `__rows` and `__row` - today, this week, busiest day
- `__chart`, `__bar`, `__fill` - clickable day bars; `__readout` names the chosen day
- `__shy` - the hide-the-numbers button

## Customise
| Token | Controls |
|---|---|
| `--ik-plate`, `--ik-plate-text` | brass header and its text |
| `--ik-paper`, `--ik-ink`, `--ik-rule` | page, text and ruled lines |
| `--ik-bar`, `--ik-bar-hi` | bar and highlighted bar colours |
| `--ik-font`, `--ik-display` | body and heading fonts |
| `--ik-grow` | bar growth time |

Slots: `data-ik-total` (starting total), `data-ik-days` (seven comma-separated counts, oldest first), the label and footer text.

## Behaviour
Adds one to a total kept in `localStorage` (`ik:site-views-ledger`), counts up, and grows the bars. Clicking a bar reads out its day. The hide button blurs the figures and remembers the choice. A real site would read these figures from a stats service. With reduced motion everything appears at once.

## Accessibility
The total is exposed as plain text once; bars are buttons with spoken labels and `aria-pressed`; the readout is a live region. Hidden mode is a visual blur only.

## Remix ideas
- A green phosphor terminal readout with ASCII bars.
- A pastel sticker-book panel with a heart for every hundred views.
- A train-station departures board where each day is a flipping row.
