# Countdown timer
An arcade-scoreboard countdown to a date, in days, hours, minutes and seconds, with a progress bar and a victory message.

## What it is
Four chunky digit boxes counting down to an event. The demo repeats every year (21 June), so it never goes stale; use a fixed date for one-off events.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-countdown-timer` - root, tokens, `data-ik-*` config
- `__kicker`, `__title`, `__foot` - copy lines
- `__cells`, `__cell` - four boxes (`data-unit` d, h, m, s)
- `__bar`, `__fill` - progress bar
- `__sr` - hidden spoken time
- `--done` - state class when the date arrives

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-border`, `--ik-border-2` | panel and frames |
| `--ik-cell`, `--ik-digit` | digit boxes |
| `--ik-text` | text |
| `--ik-bar` | progress bar |
| `--ik-font`, `--ik-title-font` | fonts |

Slots: `data-ik-target` (e.g. `2027-01-01T00:00:00`), or `data-ik-yearly` (`MM-DDTHH:MM`), `data-ik-since` (bar start for fixed targets), `data-ik-done`, copy lines.

## Behaviour
Ticks each second; the interval stops once the date arrives and the title swaps to the done message. Stores nothing. Reduced motion removes the bar transition and the done bounce.

## Accessibility
Spoken text is a hidden `role="timer"` with no live announcements. Digits hidden from assistive tech. High contrast on the dark panel.

## Remix ideas
- A paper tear-off "days until" sign with a marker scrawl.
- Spooky pumpkin-orange countdown to October 31 with flickering candle glow.
- A minimal editorial line: "34 sleeps until the zine fair".
