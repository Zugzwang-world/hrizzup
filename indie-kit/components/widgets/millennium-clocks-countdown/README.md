# Millennium clocks and countdown
Two live analogue clocks, a countdown to a date of your choice and a time-left-today meter in a silver late-nineties window.

## What it is
A "time center" window with a local clock, a world-time (UTC) clock, a days-hours-minutes-seconds countdown, and a green LED meter of how much of today is already gone. Without a target it counts down to the next 1 January.

## Seen on
- [displayman.neocities.org](https://displayman.neocities.org/): live clocks, a countdown to the year 2000 and a time-left-today widget. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-millennium-clocks-countdown` - root; `data-ik-target` and `data-ik-target-label`
- `__bar`, `__bar-title`, `__bar-dots` - the title bar
- `__clocks`, `__clock` (one per `data-ik-zone`: `local` or `utc`) with `__face`, `__ticks`, `__hand--h/--m/--s`, `__pin`, `__digits`
- `__panel`, `__block`, `__big`, `__meter`, `__meter-fill`, `__small` - countdown and today readouts

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-chrome`, `--ik-chrome-light`, `--ik-chrome-dark` | window face and bevel |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-face`, `--ik-ink`, `--ik-hand-sec` | clock face, hands, second hand |
| `--ik-led`, `--ik-led-bg` | readout colours |

Slots: `data-ik-target="2030-06-01T00:00:00"` (any date the browser parses) and `data-ik-target-label="my birthday"`.

## Behaviour
A one-second timer moves the hands, updates the digital readouts, the countdown and the day meter. It stops while the tab is hidden and restarts when it returns. The target is read in the visitor's time zone. Nothing is stored. Hands jump rather than sweep, so reduced motion needs no change.

## Accessibility
Clocks are labelled SVGs and each has a plain text time. The readouts are ordinary text (not live regions, to avoid constant announcements). Green on near-black is above 4.5:1.

## Remix ideas
- A wooden station clock with Roman numerals and a brass bezel.
- A dark neon dashboard with three zones for friends in other countries.
- A "birthday countdown" version that swaps in confetti when it reaches zero.
