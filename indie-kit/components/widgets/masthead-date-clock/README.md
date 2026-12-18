# Masthead date and live clock
A newspaper masthead whose date stamp, live clock, timezone and day-of-year are filled in by script.

## What it is
The header of a tiny made-up gazette. The date line, the ticking clock, the visitor's own timezone name, the day number and a time-of-day greeting are all written by the script when the page opens, so the page always looks freshly printed.

## Seen on
- [tabf5.com](https://tabf5.com/) - a header with a scripted date stamp and live clock showing its timezone. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-masthead-date-clock` - root and tokens
- `__strip` (and `--low`) - the top and bottom rule lines with small print
- `[data-ik-date]` - the date, in the visitor's language
- `__title`, `__motto` - the paper's name and motto
- `__time`, `__clock`, `__zone`, `__label` - the clock block
- `[data-ik-doy]`, `[data-ik-greeting]` - day-of-year and greeting
- `__lede` - a drop-cap paragraph

## Customise
| Token | Controls |
|---|---|
| `--ik-serif`, `--ik-mono` | masthead and stamp fonts |
| `--ik-paper`, `--ik-ink` | paper and ink |
| `--ik-red`, `--ik-faded` | accent and quiet text |
| `--ik-clock-bg`, `--ik-clock-fg` | clock plate and digits |

Slots: the paper's name, motto, strip texts and lede; set `data-ik-hour12="true"` for a 12 hour clock.

## Behaviour
Fills every `data-ik-*` field once, then ticks each second. The timezone name comes from the browser's own settings. Ticking pauses while the tab is hidden. With reduced motion the seconds disappear and the clock refreshes every fifteen seconds. Nothing is stored.

## Accessibility
The clock is a `time` element that does not announce every tick. Text is high-contrast ink on paper. No flashing.

## Remix ideas
- A green-phosphor ship's log with the clock in a seven-segment font.
- A train-station departure board with a flip-style date.
- A moon-phase almanac header with the time as sunrise and sunset.
