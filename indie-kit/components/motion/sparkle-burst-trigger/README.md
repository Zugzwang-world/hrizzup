# Sparkle burst trigger
A one-shot burst of glittering dots around any element, fired when something sets data-ik-burst on it; no extra markup needed.

## What it is
Two rings of sparkles drawn by the element's `::before` and `::after`, so there is nothing to add inside it. When `data-ik-burst` appears, the rings pop in close to the element, spread out past its edges while twisting in opposite directions, and fade away. The element ends exactly as it was. The demo has a heart sticker, a heading, a glossy button and a polaroid, each fired from a press (the heart and button are their own triggers; the heading and picture have little star buttons).

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sparkle-burst-trigger` - the element to surround; gains `position: relative`
- `::before` - eight sparkles in the two colours, `::after` - eight offset sparkles, slightly later
- `[data-ik-burst]` - while present, the burst runs once
- `data-ik-self` / `data-ik-burst-target` - demo script hooks: self-trigger on press, or a selector for another button's target

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 0.4s to 2s | length of the burst |
| `--ik-delay` | 0s to 0.5s | wait before it starts |
| `--ik-ease` | any easing | easing of the spread |
| `--ik-distance` | 10px to 80px | how far past the element the sparkles reach |
| `--ik-scale` | 1 to 1.6 | how far the rings grow |
| `--ik-angle` | 0deg to 90deg | twist while spreading |
| `--ik-spark`, `--ik-spark-2` | any colour | sparkle colours |

Slots: any element, and how it is triggered.

## Behaviour
The script restarts the burst by removing and re-adding `data-ik-burst` with a reflow between, and clears it on `animationend`. Several elements can burst at once (the "Sparkle everything" button). Nothing is stored. With reduced motion the dots stay put and glow in and out for half a second.

## Accessibility
The sparkles are decorative, ignore the pointer and never take focus; the triggers are real buttons with labels. Bursts only follow a visitor's own press, last under a second and never repeat on their own.

## Remix ideas
- Gold-and-white confetti dots on a "thanks for your order" button for a shop page.
- Green firefly dots on a cottagecore "light the lantern" link.
- Pixel-square sparkles (swap the gradients for square ones) on a game-score heading.
