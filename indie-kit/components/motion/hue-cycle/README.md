# Hue cycle
Hue-rotate colour cycling for borders, text and pictures: a slow trip round the colour wheel.

## What it is
Put `ik-hue-cycle` on any coloured element and every colour in it slides round the wheel together: a pink border becomes orange, green, blue, pink again. It uses the `filter: hue-rotate()` function, so it works on text, borders, SVG pictures and buttons without changing their markup.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hue-cycle` - the element whose colours rotate
- `--ik-i` - optional stagger index set in the markup
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 3s to 20s | one round trip |
| `--ik-delay` | -4s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `linear` | evenness of the colour change |
| `--ik-angle` | 60deg to 360deg | span of the cycle (use 360deg for a seamless loop) |

Content slots: any element with colour; its own colours are the starting point of the cycle.

## Behaviour
One infinite animation of `filter`. Everything inside the element rotates together, including white-ish greys (they stay neutral). `script.js` is demo-only (pause). Reduced motion removes the animation, leaving the original colours.

## Accessibility
Hue changes at a gentle pace and brightness stays constant, so there is no flashing. Because the hue moves, do not rely on colour alone to carry meaning, and check contrast on text at several angles. Reduced motion freezes it.

## Remix ideas
- A rainbow border round a profile photo on a Y2K page.
- A neon "OPEN" sign that slowly changes colour at night.
- A holographic sticker: a gradient picture with `--ik-angle: 120deg` for a subtler shimmer.
