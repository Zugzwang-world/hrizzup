# Stopwatch and pomodoro
A tomato-shaped kitchen timer that is both a lap stopwatch and a focus-and-break pomodoro timer.

## What it is
Two tools in one tin. Pomodoro mode counts down 25 minutes of focus, a 5 minute break, and a long break after four rounds, drawing a progress ring and a row of round dots. Stopwatch mode counts up with hundredths and keeps a list of laps. An optional chime plays when a round ends.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-stopwatch-pomodoro` - root, with `data-ik-focus`, `-break`, `-long` (minutes) and `-rounds`
- `__top`, `__title`, `__modes`, `__mode` - header and mode switch
- `__dial` with `__ring` (`__track`, `__arc`) and `__face` (`__phase`, `__time`, `__dots`)
- `__side` with `__ctrl` (`__btn`, the main one is `--go`), `__chime` (`__chk`), `__laps`, `__hint`
- `--done` modifier is added briefly when a countdown ends

## Customise
| Token | Controls |
|---|---|
| `--ik-body`, `--ik-body-dark`, `--ik-body-light` | the tomato body |
| `--ik-leaf` | stem and Start button |
| `--ik-screen`, `--ik-screen-ink` | the round display |
| `--ik-ring` | progress ring colour |
| `--ik-text` | text on the body |
| `--ik-font`, `--ik-digit-font` | font stacks |

Slots: the title, the hint line, and the `data-ik-*` lengths and round count.

## Behaviour
Time is measured with `Date.now()`, so it stays right when the tab is throttled. The interval runs only while the timer runs. Pomodoro rounds advance on their own, with Skip to jump ahead. Reset clears laps and rounds. The chime is made with WebAudio, only after you tick the box (the choice is remembered under `ik:stopwatch-pomodoro:chime`). Reduced motion removes the ring's smoothing and the shake at the end.

## Accessibility
The time has `role="timer"`; all controls are buttons or a checkbox with visible focus; mode buttons use `aria-pressed`; the dot row is labelled with the round count. The end-of-round shake is small and short.

## Remix ideas
- A green phosphor terminal countdown with a blinking cursor.
- A pixel-art hourglass that drains as time passes.
- A cat-shaped timer whose eyes close during the break.
