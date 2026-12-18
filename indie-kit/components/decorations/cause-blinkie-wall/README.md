# Cause blinkie wall
A dozen animated 150x20 blinkies about everyday causes in tidy rows, each clickable for a note, with size and freeze controls.

## What it is
Blinkies are the tiny banner badges of the old web. This wall shows twelve invented ones, each drawn in CSS at its true 150 by 20 size with its own trick: blinking text, a scrolling ticker, a shimmer, moving hazard stripes, a twinkling sky, a typed-out line and more. The wall scales them up so they are easy to see and read.

## Seen on
[keysklubhouse.com](https://keysklubhouse.com/): about a dozen blinkies in rows, mostly standing for social and political causes. Ours is an original rebuild of the idea, with our own wording, colours and code.

## Anatomy
- `.ik-cause-blinkie-wall` - root and tokens (`is-frozen` when stopped)
- `__title`, `__lead` - heading and intro
- `__grid`, `__cell` - the dark wall and each slot
- `__b` - one blinkie button, with a colour class (`--c1` to `--c12`) and an effect class (`--blink`, `--marq`, `--shim`, `--haz`, `--pulse`, `--star`, `--alt`, `--wave`, `--neon`, `--heart`, `--check`, `--type`); `__txt` holds its words
- `__caption` - note shown for the chosen blinkie
- `__tools`, `__size`, `__freeze` - size and freeze buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-px-font` | card font, blinkie lettering |
| `--ik-paper`, `--ik-ink`, `--ik-accent`, `--ik-line` | card colours |
| `--ik-scale` | blinkie zoom (the script and breakpoints set it) |
| `--ik-speed` | speed of the blinking text |

Slots: each blinkie's text, its colour and effect classes, its `data-note`, and `data-ik-scale`.

## Behaviour
Clicking a blinkie marks it and writes its words and note into the caption. The size buttons zoom the wall (limited on narrow screens). "Stop the blinking" freezes every effect; reduced motion starts frozen. Nothing is stored.

## Accessibility
Every blinkie is a labelled button. The caption is a status region. No effect flashes more than twice a second. All motion can be stopped.

## Remix ideas
- A kawaii wall with pastel clouds and heart outlines.
- A gothic set with black lace borders and dripping red text.
- Turn each blinkie into a link to a charity page, with a hover tooltip.
