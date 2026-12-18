# Spotlight follow background
A dark wall with a lantern of light that follows the pointer and reveals chalk scribbles hidden underneath.

## What it is
A full-bleed layer made of two parts: a hidden scene (a brick wall covered in chalk doodles and secret notes) and a dark veil with a soft round hole in it. The hole follows the pointer. When nobody is steering, the lantern wanders by itself so touch and keyboard visitors still discover the wall. A card sits on top so the page text never depends on the light.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-spotlight-follow` - root, the full-bleed layer; holds tokens and `data-ik-*` settings
- `__scene` - inline SVG wall and chalk drawings (`aria-hidden`)
- `__dark` - the veil whose radial gradient is centred on `--ik-x`, `--ik-y`
- `__card` - the readable demo card, with `__size` (lantern slider) and `__wander` (checkbox)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | chalk and card font |
| `--ik-wall`, `--ik-mortar` | brick colour and the lines between bricks |
| `--ik-chalk-1`, `--ik-chalk-2`, `--ik-chalk-3` | the three chalk colours |
| `--ik-dark` | the veil outside the light |
| `--ik-dark-mid` | the veil at the soft edge of the light |
| `--ik-glow` | warm tint inside the lantern |
| `--ik-radius` | lantern radius (the script sets it from `data-ik-radius` and the slider) |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-accent` | the card |

Slots: the SVG scribbles and all card text. Settings: `data-ik-radius` (start radius in px) and `data-ik-idle` (milliseconds before the lantern wanders).

## Behaviour
Pointer move or touch sets a target; the light eases toward it each frame and writes `--ik-x` and `--ik-y` on the root. After the idle time it drifts along a slow looping path (if the checkbox is ticked). With focus on a link or the checkbox, the arrow keys nudge the lantern. The loop stops when the tab is hidden. With reduced motion the light jumps straight to the pointer, never wanders and never eases. Nothing is stored. The root sets `touch-action: none` so dragging a finger moves the light instead of scrolling; remove that line if you lift this into a long page.

## Accessibility
The scene is decorative and hidden from assistive tech; all real content lives in the card on solid colour. The size slider and wander checkbox are native inputs with visible focus. Nothing flashes.

## Remix ideas
- A museum at midnight: marble wall, gold-leaf labels revealed by the beam.
- Underwater cave with a diver's torch and glowing creatures in the rock.
- A starfield where the beam reveals constellation lines and their names.
