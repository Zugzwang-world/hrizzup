# Slideshow with fade
An auto-advancing picture window with cross-fades, a progress bar, pause, previous/next and dot buttons.

## What it is
A pastel desktop-window slideshow of four drawn "postcards". Slides cross-fade on a timer shown by a thin progress bar; hovering or focusing pauses it, and the buttons do exactly what they say.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-slideshow-fade` - root, with `data-ik-interval` (ms per slide)
- `__titlebar`, `__count` - window title and "1 / 4"
- `__window` > `__slides` > `__slide` (a `figure` holding an SVG and `__cap`)
- `__progress` > `__bar` - the timer
- `__controls` with `__btn`, `__toggle` and `__dots` (dots are built by the script)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | UI font |
| `--ik-face`, `--ik-light`, `--ik-dark` | window bevel colours |
| `--ik-title-a`, `--ik-title-b` | title bar gradient and progress colour |
| `--ik-ink` | text colour |
| `--ik-fade-time` | cross-fade length |
| `--ik-width` | maximum width |

Slots: each `figure` (swap the SVG for an `<img>`), captions, window title, `data-ik-interval`.

## Behaviour
The progress bar's CSS animation ends when the next slide is due, and that event advances the slideshow, so pausing the animation pauses the show. Hover, keyboard focus and hidden tabs pause it. Nothing is stored. With reduced motion the slideshow starts paused, fades are instant and there is no bar.

## Accessibility
Carousel roles and labels on the root and slides; inactive slides are `aria-hidden`; a real pause button with `aria-pressed`; the region switches to polite announcements when paused. Controls are buttons.

## Remix ideas
- A cozy cottagecore frame with pressed-flower corners and handwriting captions.
- A fullscreen hero version with big serif headlines on each slide.
- A slideshow on a CRT monitor with scanlines and a blinking cursor.
