# Floating bubbles
A fish-tank panel where glassy bubbles rise and sway behind a text card; poke one to pop it.

## What it is
Rising bubbles are a favourite indie-web background touch. This one is a whole little aquarium: water gradient, gravel, seaweed and a placard card holding your text. Bubbles are made by the script, each with its own size, speed and sway.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-floating-bubbles` - root, the tank; holds tokens and `data-ik-count`
- `__water` - layer the script fills with bubbles
- `__bubble` and `__skin` - one bubble (rises) and its glassy look (sways, pops)
- `__weed`, `__sand` - decorative scenery
- `__card`, `__title`, `__text`, `__score`, `__blow` - the content card, pop counter and the button

## Customise
| Token | Controls |
|---|---|
| `--ik-water-top`, `--ik-water-bottom` | water gradient |
| `--ik-bubble-rim`, `--ik-bubble-fill` | bubble outline and tint |
| `--ik-glass`, `--ik-sand`, `--ik-weed` | tank scenery |
| `--ik-card-bg`, `--ik-card-ink` | text card |
| `--ik-font` | font stack |
| `--ik-tank-height` | tank height and rise distance |
| `--ik-float-time` | spare speed token |

Slots: title, card text, `data-ik-count` (bubbles alive at once).

## Behaviour
The script creates `data-ik-count` bubbles with random size, position, speed and sway. Pressing a bubble pops it and a fresh one appears a moment later. "Blow bubbles" releases a burst. Bubbles stop being drawn while the tab is hidden. Nothing is stored. With reduced motion bubbles sit still and popping removes them at once.

## Accessibility
Bubbles are mouse and touch toys and are not in the tab order; the button is a real button with a visible focus ring. The score is a polite live region. No flashing.

## Remix ideas
- Pink soap bubbles over a bathroom-tile pattern for a kawaii diary.
- Champagne-gold bubbles in a dark bar-menu page.
- Swap bubbles for rising paper lanterns on a night sky.
