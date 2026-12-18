# TV static noise
Animated analogue-TV snow on a canvas, with scanlines, a rolling bar, and Snow / Ghost / Tune in buttons that reveal a test card.

## What it is
The "no signal" background. A tiny 180-cell-wide canvas is refilled with random grey grain about ten times a second and stretched over the page with hard pixels, so the snow looks chunky. A CSS test card of seven colour bars sits underneath; the mode buttons fade the snow out to reveal it. Scanlines, a dark vignette and a slow brighter band that rolls down the glass finish the effect.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bungles.net](https://bungles.net/) - Looping webm background clips.
- [wrender.neocities.org](https://wrender.neocities.org/) - Static GIF at page bottom.

## Anatomy
- `.ik-tv-static-noise` - root, tokens, `data-ik-mode`, `data-ik-fps`
- `__card-art` - the test card bars (`aria-hidden`)
- `__canvas` - the snow (`aria-hidden`)
- `__roll`, `__glass` - rolling bar, scanlines and vignette (`aria-hidden`)
- `__osd` - the on-screen box (`__channel`, `__state`, `__title`, `__text`) with `__tune` and `__btn` buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-bar-1` to `--ik-bar-7` | test card colours |
| `--ik-snow-opacity`, `--ik-ghost-opacity` | static strength per mode |
| `--ik-fade` | fade time between modes |
| `--ik-osd-bg`, `--ik-osd-text`, `--ik-osd-accent`, `--ik-osd-edge`, `--ik-font` | the on-screen box |

Slots: the box text, the start mode in `data-ik-mode`, and `data-ik-fps` (capped at 12).

## Behaviour
The script paints new grain at a fixed low rate, pauses when the tab is hidden, and the buttons set `data-ik-mode`; CSS does the cross-fade. With reduced motion the grain is painted once, the roll bar is hidden and fades are instant. Nothing is stored.

## Accessibility
Decorative layers are `aria-hidden`. The box is near-white on near-black. Grain is fine-grained random noise at 10 Hz or less, so the overall brightness does not pulse; the "Tune in" button gives a calm view, and reduced motion freezes the snow.

## Remix ideas
- Green radar-screen static with a sweeping line instead of snow.
- Coloured VHS tracking noise: horizontal tearing bands and a "PLAY" label in the corner.
- Fog of film grain: slower, sparser, sepia noise over a family-photo card.
