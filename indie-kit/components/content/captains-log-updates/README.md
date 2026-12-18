# Captain's log updates
Site updates written as a ship's log: boxed day stamps, dates and weather, deep links to subpages, folding entries and an oldest-first switch.

## What it is
A themed changelog: each update is a log entry with a stamped day count, a date, the weather at sea and a line about what changed, linking to the page it touched. Entries fold shut and the whole log can flip direction.

## Seen on
[seafare.neocities.org](https://seafare.neocities.org/): An update feed styled as a captain's log, with bold date stamps and deep links to subpages. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-captains-log-updates` - root
- `__head`, `__rose`, `__title`, `__sub`, `__flip` - masthead and order switch
- `__list` , `__entry` - the voyage line with a dot per entry
- `__details`, `__stamp`, `__day`, `__date`, `__weather` - the folding header
- `__text`, `__foot` - body and closing line

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | parchment |
| `--ik-paper-edge` | darkened page edge |
| `--ik-ink` | text |
| `--ik-stamp` | red stamp and heading colour |
| `--ik-rule` | ruled lines |
| `--ik-link` | link colour |
| `--ik-rope` | rope border |
| `--ik-font` | serif font |

Slots: title and ship name, per entry: day number, date, weather, text with links, footer line.

## Behaviour
Entries use native `details` folding. The button reverses the entries in the DOM, so reading order and tab order always match. Nothing is stored; nothing animates.

## Accessibility
Folding is native `details`, the order switch is a toggle button with `aria-pressed`, and the stamps are plain text. Reading and tab order follow the visible order.

## Remix ideas
- A space-station log with stardates and a dark console look.
- A garden journal with pressed leaves and weather icons.
- A train conductor's ledger with ticket-punch dates.
