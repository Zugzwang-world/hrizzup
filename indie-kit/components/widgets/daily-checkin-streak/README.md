# Daily check-in streak
A paper loyalty card where a visitor stamps today's square, keeping a streak count that gold-stamps every seventh day.

## What it is
A stamp calendar pinned to a corkboard. One button stamps today; past squares can't be edited. Three counters show the current streak, the best streak and the total stamps. Three weeks are shown (set `data-ik-weeks`), with the weekday columns lined up.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-daily-checkin-streak` - root, with `data-ik-weeks` (1 to 8) and `data-ik-seed`
- `__head` (`__title`, `__sub`)
- `__stats` of `__stat` items (`__streak`, `__best`, `__total`)
- `__card` - `__dows` (weekday header) and `__grid` of `__cell` squares, each with `__num` and `__mark`
- Cell modifiers: `--on`, `--gold`, `--today`, `--future`, `--new`
- `__foot` - `__go`, `__msg`, `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-cell` | card and square colours |
| `--ik-ink`, `--ik-line` | text and rules |
| `--ik-stamp` | stamp ink and title colour |
| `--ik-gold` | seventh-day stamp |
| `--ik-today` | today's outline and counters |
| `--ik-font`, `--ik-title-font` | font stacks |

Slots: title and subtitle, `data-ik-weeks`, `data-ik-seed` (1 pre-fills a believable history on the first visit, 0 starts empty), the messages in `script.js`.

## Behaviour
Stamps are stored as local dates in `localStorage` under `ik:daily-checkin-streak`. The current streak counts back from today, or from yesterday if today isn't stamped yet, so a streak isn't lost until a whole day is missed. "Start a fresh card" clears everything. A real site would keep the stamps on a server per visitor. Reduced motion removes the stamp-down animation.

## Accessibility
Every square has a text label with its date and state; stamped days also carry a star shape, not only colour. The button is disabled once today is stamped and the message is a polite live region.

## Remix ideas
- A coffee-shop punch card with a hole punch instead of stamps.
- A pixel-art farm where each check-in grows a crop.
- A night-sky chart where each day lights a star in a constellation.
