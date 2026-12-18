# Hover pop-out layers
A layered card whose background drifts back and whose front figure lifts out past the card edge on hover, with a deepening shadow.

## What it is
A paper diorama for character cards, album art and portfolio tiles. Layers inside a clipped frame shift by their depth (`--ik-i`) so the scene seems to deepen; one front layer sits outside the frame, so when it rises and tilts it genuinely escapes the card.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hover-pop-out-layers` - the root card (sets size, tokens, focus)
- `__frame` - the clipped window with its border; holds the scenery
- `__layer` - one scenery layer; set `style="--ik-i: N"` for its depth (0 is furthest)
- `__layer--front` - the figure outside the frame, depth 3
- `__caption` - label strip at the bottom
- `[data-ik-on]` - holds the popped state

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.25s to 0.8s | how long the pop takes |
| `--ik-delay` | 0s to 0.3s | wait before the pop |
| `--ik-ease` | any cubic-bezier | easing; default overshoots |
| `--ik-distance` | 4px to 20px | parallax step per layer |
| `--ik-scale` | 1.05 to 1.35 | front figure growth |
| `--ik-radius` | 0px to 24px | frame corners |

Slots: swap any layer's SVG for your own art; add more layers with `--ik-i` 1 or 2.

## Behaviour
Each layer's transform on hover is computed from its own `--ik-i`: `translateY(distance * (1 - i))` and a tiny scale. The front layer also rotates a little and its `drop-shadow` filter deepens. All CSS. The demo script only wires the hold switch. Reduced motion: layers do not move.

## Accessibility
The card is `role="img"` with a written description; the art inside is `aria-hidden`. Keyboard focus triggers the pop. Nothing flashes.

## Remix ideas
- A haunted-house trading card where a ghost slides out of the doorway.
- Pixel-art monsters that stomp forward from a cave mouth.
- Product cards for a zine shop where the cover rises out of the frame.
