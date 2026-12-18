# Thumb pad pocket player
A squat translucent pocket music player with a menu screen beside a square thumb pad you can really circle round.

## What it is
An invented early-2000s pocket player, "Pebble": a landscape pebble in see-through tangerine plastic with ribbed innards showing, a mint LCD on the left (main menu, songs list, Now Playing) and, on the right, a dark rounded-square thumb pad with four chunky corner keys (MENU, previous, next, play/pause) and a yellow diamond OK key in the middle. On narrow screens the pad drops below the screen.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [combatbaby.neocities.org](https://combatbaby.neocities.org/) - iPod-styled playlist box with about twenty tracks, thumbnails and listen buttons that link to video.

## Anatomy
- `.ik-player-clickwheel` - root; `data-ik-tracks` picks tunes (0 to 7)
- `__screen` - `__bar` (`__state`, `__heading`, `__battery`) and `__body`, which the script fills with `__row` / `__row--sel` lists or the `__np` page (`__art`, `__meter`, `__track`, `__fill`, `__num`)
- `__wheel` - the square thumb pad (class name kept for the script), with `__menu`, `__back`, `__fwd`, `__pp` corner keys and the `__ok` diamond key
- `__hint` - the instruction line
- `--dim` modifier (the Backlight menu item)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-body`, `--ik-body-edge` | casing |
| `--ik-screen`, `--ik-screen-ink` | LCD background and text |
| `--ik-select` | highlighted row, progress and focus |
| `--ik-wheel`, `--ik-wheel-ink` | thumb pad face and key legends |
| `--ik-center` | OK key and pad focus ring |
| `--ik-wheel-size` | thumb pad size |
| `--ik-scale` | one design pixel: every size is a multiple of it, so one value grows or shrinks the whole player |

Slots: menu names (`MAIN` in the script), `data-ik-tracks`, hint text, `TUNES` names.

To use a real file, remove the engine and map `load`, `play`, `pause`, `pos`, `dur`, `volume` onto an `Audio` element.

## Behaviour
Circle a thumb or pointer round the pad (30 degrees per step), roll the mouse wheel over it, or focus it and use the arrow keys, Enter and Escape. Choosing a song loads it and plays. The corner keys work from any page. Backlight dims the screen. Nothing is stored. The only motion is the progress bar, which stays smooth; there are no animations to reduce.

## Accessibility
The thumb pad is a focusable group with arrow-key, Enter and Escape support; the keys are real buttons with labels; the screen is a polite live region; drag is optional.

## Remix ideas
- A pastel jelly-bean case in five colours with a matching pad.
- A black-and-green terminal screen with monospaced menu rows.
- A square sticker-covered MP3 stick with a four-way rocker instead of the square pad.
