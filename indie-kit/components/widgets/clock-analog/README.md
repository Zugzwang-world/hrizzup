# Analog clock
A brass-rimmed kitchen wall clock in inline SVG with hour, minute and ticking second hands and a silly time-of-day caption.

## What it is
A round clock drawn entirely in SVG, driven by the visitor's own clock. The caption below translates the hour into a gentle joke ("cat dinner time").

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [displayman.neocities.org](https://displayman.neocities.org/) - Live clocks, countdown to the year 2000 and time-left-today widgets.

## Anatomy
- `.ik-clock-analog` - root figure, holds tokens
- `__svg` - the drawing; `__rim`, `__rim-inner`, `__face` are the rings and dial
- `__ticks` - 60 tick marks and four numerals, built by the script
- `__hand--hour`, `--minute`, `--second` - the hands
- `__pin` - centre pin
- `__caption` and `__words` - the joke line

## Customise
| Token | Controls |
|---|---|
| `--ik-rim`, `--ik-rim-dark` | ring and outlines |
| `--ik-face` | dial colour |
| `--ik-tick` | ticks and numerals |
| `--ik-hand`, `--ik-second` | hands and pin |
| `--ik-brand` | printed text |
| `--ik-size`, `--ik-font` | width and caption font |

Slots: the `WORDS` list in script.js, the printed brand text, `data-ik-label`.

## Behaviour
Updates every second with `setInterval`, paused while the tab is hidden. Reads the local time only. Stores nothing. Hands are set by SVG `transform` attributes, so there is no tween to reduce; the seconds simply step.

## Accessibility
The SVG has `role="img"` and an aria-label that includes the current time, refreshed each tick. No flashing.

## Remix ideas
- A midnight-blue gothic clock with a bat-wing second hand and Roman numerals.
- A pixel-art alarm clock face built from stepped rectangles.
- A pastel kawaii cat clock with a swinging tail.
