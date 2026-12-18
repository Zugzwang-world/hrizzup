# Slide projector
A holiday slide show on a dim-room screen: warm beam, drifting dust, scratches, and a clunky click between slides.

## What it is
Six 1970s-style holiday slides, each an inline SVG scene toned with a sepia filter, shown on a screen lit by a projector with a lens, tray and big click button. Dust specks and a hairline scratch drift over the picture, and each new slide drops in from the top like a real carousel slide.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-slide-projector` - root, tokens
- `__screen` holding `__slide` elements (each with `__caption`, a picture class `__pic--beach`... and an inline SVG `__art` scene), plus `__dust`, `__grain`, `__vignette`, `__count`
- `__beam` - the light cone
- `__machine` - `__tray`, `__lens`, `__vents`, `__controls` with `__btn` buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-beam` | light cone colour |
| `--ik-body`, `--ik-body-dark`, `--ik-body-light` | projector casing |
| `--ik-ink` | text colour |
| `--ik-screen` | blank screen colour |
| `--ik-change-time` | slide drop-in time |

Slots: slides (any element with the `__slide` class) and captions.

## Behaviour
Click, the big button, the screen or the arrow keys change slides; the counter updates. Sound is opt-in: turn it on and each change plays a short synthesized clunk with WebAudio, created only after that click. Nothing is stored. With reduced motion slides swap instantly and dust stops drifting.

## Accessibility
Each slide has a text description; buttons are labelled; the counter is a status region; sound is off by default. No flashing: the change fades quickly rather than blinking.

## Remix ideas
- A school-lesson overhead projector with a handwritten transparency and a warm fan hum.
- A cinema-style film reel with sprocket holes and a shaky gate weave.
- A sci-fi hologram projector with cyan scanlines and a flickering base.
