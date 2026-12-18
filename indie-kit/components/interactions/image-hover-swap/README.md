# Image hover swap
Snapshot photos that cross-fade to a second picture and caption when pointed at, focused or tapped.

## What it is
The classic "hover to see the other picture" trick: a before/after, day/night or summer/winter pair stacked in one frame. The second picture fades in over the first on hover, and the handwritten caption swaps with it. The three demo photos are drawn as inline SVG scenes (a lighthouse, an oak by a bus stop, a cat), so there are no image files.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bridget.party](https://bridget.party/roomfall) - Hover GIFs laid over the base picture, with a blocker layer to stop stray pointer events.

## Anatomy
- `.ik-image-hover-swap` - one snapshot (root class on each item); modifiers `--lighthouse`, `--oak`, `--cat` only change the tilt
- `__photo` - the `<button>` holding everything; carries `aria-pressed`
- `__frame` - the picture window (set by `--ik-ratio`)
- `__img--a`, `__img--b` - the two stacked pictures; swap in any `<svg>` or `<img>`
- `__caps`, `__cap--a`, `__cap--b` - the two captions, stacked in one grid cell
- The `__demo-page`, `__demo-title`, `__demo-sub`, `__demo-row` wrappers exist only for the demo page

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | caption font |
| `--ik-card` | snapshot card colour |
| `--ik-ink` | caption colour |
| `--ik-ratio` | picture shape (`4 / 3`, `1 / 1`, ...) |
| `--ik-time` | fade length |
| `--ik-tilt` | resting rotation |
| `--ik-corner` | photo-corner colour |

Slots: both pictures, both captions and the button's `aria-label` (say what each state shows).

## Behaviour
Hover (on devices that can hover) and keyboard focus show picture B through CSS alone. On touch devices a tap flips it and a second tap flips it back; on hover devices Enter or Space also toggles it, which keeps it flipped after the pointer leaves. The only state is `aria-pressed`; nothing is stored. Reduced motion removes the fade and the lift, so the pictures swap instantly.

## Accessibility
Each photo is one real button with a descriptive `aria-label` that names both states, so screen-reader users know what they will see without relying on hover. The pictures are `aria-hidden`. Keyboard focus triggers the same swap as hover, with a bold outline. Caption text is dark on cream.

## Remix ideas
- A "then and now" gallery of a neighbourhood, with sepia and colour photos swapping.
- Product pages where hovering a mug shows it in use.
- Character art where hovering a portrait shows the blushing or angry version.
