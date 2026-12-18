# Viewfinder camera frame
A camera-style heads-up display laid over a picture, with a focus box you can move, zoom, grid lines and a shutter.

## What it is
A landscape drawn in two layers (far hills and near reeds) under a DSLR-style overlay: corner brackets, REC dot, shutter speed, aperture, ISO, battery and a zoom readout. Tap to set focus: the layer you aim at goes sharp and the other blurs. The shutter snaps a white fade and adds a thumbnail to the roll.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-viewfinder-camera-frame` - root, tokens
- `__finder` - the focusable window with `__scene` (`__far`, `__near`, `__flash`), `__grid`, four `__corner`s, `__focus`, two `__hud` bars (`__rec`, `__zoom`, `__shots`) and `__state`
- `__panel` - `__range` zoom, `__btn` grid toggle, `__shutter`, `__roll` with `__thumb`s

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | HUD font |
| `--ik-body`, `--ik-body-light` | camera body colours |
| `--ik-hud`, `--ik-hud-bg` | overlay text and bar background |
| `--ik-focus` | focus box and ok colour |
| `--ik-rec` | record dot and shutter colour |
| `--ik-focus-time` | how fast focus travels and pulls |

Slots: the two scene layers (use a real photo as `__far` and a cutout as `__near`), readout texts.

## Behaviour
Click or tap sets the focus point; arrow keys nudge it; Enter or the shutter takes a photo (flash fade, counter, thumbnail, up to eight kept). The zoom slider scales the scene around its centre; Grid shows a rule-of-thirds overlay. Nothing is stored. With reduced motion there is no flash, blink or easing.

## Accessibility
The finder is focusable and its label explains the keys; all controls are real buttons or inputs; state changes are announced through a status line. The REC dot blinks slowly (once a second at most).

## Remix ideas
- A green phosphor night-vision security cam with crosshair and timecode.
- A toy instant-camera frame with rainbow stripe and a pop-out print.
- A film-camera viewfinder with a light-meter needle and split-image focus.
