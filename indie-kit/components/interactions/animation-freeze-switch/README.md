# Animation freeze switch
A chunky Play/Stop remote that freezes every looping animation on the page mid-frame, like pausing a gif, with per-picture toggles.

## What it is
Old animated gifs cannot be paused, so some sites add a Play/Stop control that freezes them. This is the same kindness for CSS loops: six little looping pictures (pinwheel, bouncing ball, blinking eyes, equaliser, rain, construction tape) and a remote with two keys and an LED. Stop pauses each loop where it is, which is how a frozen gif looks.

## Seen on
[kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/) has a Play/Stop control that freezes the animated gifs on the page. Ours is an original rebuild of the idea, with our own loops and art.

## Anatomy
- `.ik-animation-freeze-switch` - root; `--stopped` is added when frozen
- `__remote`, `__title`, `__lede`, `__pad`, `__btn` (`--play`, `--stop`), `__led`, `__dot`, `__state`, `__tip` - the control
- `__grid` - the pictures; `__frame` (a figure; `--run` and `--still` are per-picture overrides) holds a `__shot` button and a `__scene` with a modifier per picture
- `figcaption` - the fake file name and size

## Customise
| Token | Controls |
|---|---|
| `--ik-board`, `--ik-ink` | board and outlines |
| `--ik-key`, `--ik-key-dark` | the keys |
| `--ik-led-on`, `--ik-led-off` | the status light |
| `--ik-panel`, `--ik-panel-text` | the remote |
| `--ik-speed` | speed of every loop (2 is double speed) |
| `--ik-font`, `--ik-head-font` | fonts |

Slots: add a frame with your own looping scene. Any element inside `__frame` with a CSS animation is frozen automatically, because the pause rule applies to everything inside.

## Behaviour
Play and Stop set `animation-play-state` on every animated thing inside the frames. The choice is saved in `localStorage` under `ik:animation-freeze-switch`. Clicking one picture overrides the global setting for just that picture until the next Play or Stop. With reduced motion everything starts frozen, loops are off, and the buttons still toggle the state label.

## Accessibility
The control is two real toggle buttons with a live status label, so it also acts as a pause control for people who find movement hard. Pictures are buttons with names. Nothing flashes more than twice a second.

## Remix ideas
- A single pause icon fixed in the corner that stops every animation on a whole site.
- A cassette-deck remote with a rewind key that restarts all loops from frame one.
- Per-picture speed knobs instead of a single switch.
