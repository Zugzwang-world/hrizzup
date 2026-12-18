# Drift parallax (auto)
Layers, headings or stickers that drift sideways at their own speeds with no pointer needed, for a living parallax scene.

## What it is
A looping side-to-side drift. Add `ik-drift-parallax-auto` to any element and give each one a different distance and duration: far things move little and slowly, near things move far and faster, which reads as depth. The demo stacks a dusk landscape of five layers, then drifts a three-layer heading, a paper-boat sticker and a button the same way.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-drift-parallax-auto` - the moving element (transform only)
- `--ik-i` - a number set in the markup that shifts where in its loop the element starts, so layers never line up
- `[data-ik-paused]` - set by the demo's pause switch; pauses the loop

Layers meant to fill a scene should be wider than their frame (the demo uses 124% wide, offset 12% left) so no edge shows as they drift.

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 4s to 40s | time for one swing across; longer is calmer |
| `--ik-delay` | 0s to 5s | extra start offset |
| `--ik-ease` | `ease-in-out`, `linear` | easing of each swing |
| `--ik-distance` | 2px to 80px | how far it moves each way (negative flips direction) |

Slots: whatever the element holds; `--ik-i` in an inline style.

## Behaviour
Pure CSS keyframes with `alternate`, so the loop never jumps. The demo script only wires the pause switch to `data-ik-paused`. Nothing is stored. With reduced motion the layers stay at rest.

## Accessibility
Decorative layers are `aria-hidden`; the heading keeps a single accessible label. The pause switch is a real checkbox with `role="switch"`. Motion is slow and small and never flashes.

## Remix ideas
- A night-sea header with waves drifting in opposite directions using negative `--ik-distance`.
- Cut-paper forest layers in greens for a cottagecore blog banner.
- Drifting cloud stickers behind a kawaii "welcome" heading, each with its own speed.
