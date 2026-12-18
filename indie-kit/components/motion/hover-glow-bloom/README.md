# Hover glow bloom
On hover an element blooms with a coloured halo, brightens and drifts in hue; works on text, pictures and boxes.

## What it is
A neon-sign hover. Rest state is slightly dimmed; on hover two stacked `drop-shadow` halos open up in `--ik-glow`, the element brightens and its hue rotates by `--ik-angle`. Because it is all `filter`, it follows the true outline of SVG art and text, not just a rectangle.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hover-glow-bloom` - put on any element
- `--cyan`, `--magenta`, `--lime` - optional colour variants that set `--ik-glow` and `--ik-angle`
- `[data-ik-on]` - holds the glowing state (the demo switch sets it)

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.2s to 0.8s | how long the bloom takes |
| `--ik-delay` | 0s to 0.3s | wait before it starts |
| `--ik-ease` | any easing | easing curve |
| `--ik-glow` | any colour | halo colour |
| `--ik-bloom` | 4px to 20px | inner halo radius (the outer is three times that) |
| `--ik-angle` | -60deg to 60deg | hue drift while glowing |
| `--ik-scale` | 1 to 1.12 | scale while glowing |

Slots: any content.

## Behaviour
A CSS transition on `transform` and `filter`, triggered by `:hover`, `:focus-visible` or `[data-ik-on]`. The rest and active filter lists have the same shape so they interpolate smoothly. The demo script only wires the hold switch. Reduced motion: no scaling, the glow just fades in.

## Accessibility
Keyboard focus triggers it. Brightness and scale change as well as colour, so the effect does not rely on hue alone. Nothing flashes.

## Remix ideas
- A haunted-house version: sickly green bloom, slow 0.8s ease, small hue drift.
- A candle-lit cottagecore button: warm amber bloom with no hue shift.
- Neon nav links in a diner-sign layout, each with a different `--ik-glow`.
