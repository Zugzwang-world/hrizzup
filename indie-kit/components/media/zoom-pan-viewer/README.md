# Zoom and pan viewer
A brass-framed window onto a big picture you can zoom with wheel, pinch or buttons and drag around.

## What it is
An old sea chart drawn in inline SVG, with very small writing hidden in it so zooming feels rewarding. The picture is clamped to the window, so you never drag it out of view.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-zoom-pan-viewer` - root, tokens, `data-ik-max` (largest zoom, default 6)
- `__head` with `__title` and `__level` (zoom percent)
- `__view` - the focusable window; `__world` is the moving layer holding `__art`
- `__tools` - `__btn` buttons (`data-ik-act`: in, out, reset) and `__slider`
- `__hint` - the small print

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-brass-light`, `--ik-brass`, `--ik-brass-dark` | the metal frame |
| `--ik-ink` | text and button backgrounds |
| `--ik-glass` | colour behind the picture |
| `--ik-accent` | focus ring and slider colour |
| `--ik-view-height` | tallest the map window may grow (the window keeps the 3:2 map shape) |
| `--ik-ease` | easing time for button and key zooms |

Slots: the SVG (keep a 600 by 400 viewBox, or change the ratio in `measure()`), title and hint.

## Behaviour
Wheel zooms around the pointer; dragging pans; two fingers pinch. Buttons, the slider and keys (arrows, plus, minus, 0) work too. The window resizes cleanly. Nothing is stored. Button and key zooms ease, unless reduced motion is on.

## Accessibility
The window is focusable with a label explaining the controls, and every pointer action has a keyboard or button equivalent. The zoom level is a status region; the art is decorative.

## Remix ideas
- A blueprint of a house with white lines on blue and tiny annotations.
- A sheet of pixel-art sprites you can inspect up close, with a pixel grid appearing when zoomed.
- A star chart that reveals constellation names as you zoom in.
