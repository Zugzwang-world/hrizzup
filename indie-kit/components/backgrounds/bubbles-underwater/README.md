# Rising bubbles
A cheerful aquarium: glossy bubbles wobble upward on a canvas and pop when tapped, over swaying seaweed and sunbeams, with a blow-bubbles button.

## What it is
A bright tank background. Bubbles of different sizes are spawned at the bottom, rise at speeds that depend on their size and sway side to side. Tap or click one and it pops into a ring and a few droplets. Sunbeams, seaweed and sand are CSS and inline SVG.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-bubbles-underwater` - root, tokens and `data-ik-*` settings
- `__rays` - slowly swinging sunbeams
- `__floor` - SVG sand, rocks, shell and `__weed` fronds
- `__canvas` - the bubbles and pops
- `__card` - sample tank sign: `__kicker`, `__title`, `__text`, `__blow` (button)

## Customise
| Token | Controls |
|---|---|
| `--ik-water-top`, `--ik-water-mid`, `--ik-water-deep` | water gradient |
| `--ik-sand`, `--ik-weed` | floor colours |
| `--ik-ray` | sunbeam brightness |
| `--ik-card`, `--ik-text`, `--ik-accent` | card |
| `--ik-font` | font |

Slots: card text, `data-ik-max` (most bubbles at once) and `data-ik-rate` (spawn speed).

## Behaviour
A `requestAnimationFrame` loop moves the bubbles and stops when the tab is hidden or the section is off screen. Pointer taps pop a bubble under the finger. The button releases fourteen bubbles from where it sits. With reduced motion the bubbles stand still; popping and the button still work and redraw once. Nothing is stored.

## Accessibility
The canvas holds no content. Popping is a bonus; the button gives keyboard users the same fun. The card is pale text on deep blue and ignores the pointer so taps reach the bubbles (only the button takes clicks).

## Remix ideas
- Soap-bath version: pastel bubbles, tiled bathroom wall and a rubber duck.
- Fizzy lemonade in a glass with yellow bubbles rising and a lemon slice.
- Deep-sea version: dark water, faint glowing bubbles and an anglerfish light.
