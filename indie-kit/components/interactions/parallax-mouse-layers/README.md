# Parallax mouse layers
A synthwave sunset header whose layers drift at different speeds as the pointer moves, giving it depth.

## What it is
Seven stacked layers (sky, sun, far mountains, near mountains, grid floor, foreground palms and the title card) each shift opposite to the pointer by a different amount. Far layers barely move, near ones move a lot, and the scene seems to have real depth. The pointer position is smoothed so everything glides rather than jumps, and it settles back when the pointer leaves.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-parallax-mouse-layers` - root; focusable; `data-ik-ease` tunes the glide (0.02 to 0.5)
- `__layer` - every layer, positioned larger than the frame so the edges never show
- `__layer--sky`, `--sun`, `--far`, `--near`, `--grid`, `--palms`, `--title` - the layers; each sets only its own `--ik-depth` from a token
- `__title`, `__sub`, `__nav`, `__link` - the title card contents (the card is also a layer, so text moves gently too)
- `--ik-px` and `--ik-py` - the pointer position from -1 to 1, written by the script on the root

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | text fonts |
| `--ik-ink` | text colour |
| `--ik-neon`, `--ik-pink` | frame and link accent colours |
| `--ik-shift` | the maximum travel of a layer with depth 1, in pixels |
| `--ik-depth-sky`, `-sun`, `-far`, `-near`, `-grid`, `-palms`, `-title` | how far each layer moves (a multiple of `--ik-shift`) |

Slots: the SVG art of each layer, the title text and the links. Add a layer by giving it the `__layer` class and a `--ik-depth`.

## Behaviour
Moving the pointer, dragging a finger or pressing the arrow keys (when the root is focused) sets a target; a small `requestAnimationFrame` loop eases toward it and stops once settled, so nothing runs while the scene is at rest. Layers move with a CSS `translate3d` computed from `--ik-px`, `--ik-py` and each layer's depth. With reduced motion the layers stay still and the listeners do nothing.

## Accessibility
All layers except the title card are `aria-hidden`; links are normal links with a focus ring and stay clickable even while moving a little. The root is focusable with a label explaining the arrow keys. The movement is slow and small (never more than a few dozen pixels), and reduced motion turns it off completely.

## Remix ideas
- A cosy window scene with curtains, a rainy city and a cat, each layer shifting like a view from a room.
- Paper-cut forest layers in greens and mist for a nature-journal homepage.
- A starfield with three speeds of stars and a planet in front for a space-fan site.
