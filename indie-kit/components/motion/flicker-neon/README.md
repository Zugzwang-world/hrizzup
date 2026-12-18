# Flicker neon
Irregular neon-tube and candle flicker for glowing signs, outlines, buttons and flames.

## What it is
`ik-flicker-neon` makes a glowing thing look like it is running on a tired transformer: mostly steady, with a short stutter now and then. `ik-flicker-neon--candle` is the calmer cousin for flames: a continuous, uneven lick of scale, lean and brightness. The glow itself (text-shadow, drop-shadow) is yours to style; the preset only animates opacity and transform.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-flicker-neon` - base neon-tube flicker
- `.ik-flicker-neon--candle` - flame variant, hinged at its base
- `--ik-i` - optional stagger index set in the markup
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | tube 5s to 12s; candle 1s to 3s | the whole pattern |
| `--ik-delay` | -3s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `linear`, `ease-in-out` | easing between dips |
| `--ik-depth` | 0.1 to 0.6 | how deep a dip goes |
| `--ik-scale` | 0.03 to 0.15 | flame stretch (candle only) |

Content slots: any glowing text, outline, picture or flame shape.

## Behaviour
Pure CSS keyframes with uneven percentages, so the stutters feel random while the loop is long enough not to look repetitive. Each cluster has no more than two quick dips and never goes to black. `script.js` is demo-only (pause). Reduced motion holds a steady glow.

## Accessibility
Flicker is partial and brief, far below the three-flashes-a-second limit, and only opacity changes (the glow does not pulse in size). Keep text legible at its dimmest. Reduced motion turns it off.

## Remix ideas
- A haunted-house "VACANCY" sign where the "NO" is the part that flickers.
- A bonfire gif replacement for a camping page: stack three `--candle` flames of different sizes.
- A cyber-terminal heading with a green glow and `--ik-depth: 0.2` for a subtle shimmer.
