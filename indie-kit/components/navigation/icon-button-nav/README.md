# Icon button nav
Pixel-art icon tiles with a label under each, in a neon arcade panel.

## What it is
Six navigation tiles, each with an 8 by 8 pixel icon drawn as inline SVG (house, book, note, star, gamepad, envelope). Icons bob on hover or focus; the current page is a solid pink tile. No image files.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-icon-button-nav` - root `<nav>`, holds the tokens
- `__grid` - responsive grid of tiles
- `__btn` - one link tile (`aria-current="page"` for the active one)
- `__icon` - the SVG; its `__accent` path takes the second colour
- `__label` - the visible text

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | label font |
| `--ik-tile-bg`, `--ik-tile-border` | tile fill and border |
| `--ik-icon`, `--ik-icon-accent` | icon main and detail colours |
| `--ik-label` | label colour |
| `--ik-hover-bg` | hover fill |
| `--ik-active-bg`, `--ik-active-label` | current page tile |
| `--ik-focus` | focus outline |
| `--ik-icon-size` | icon size |
| `--ik-bob-time` | hover bob speed |

Slots: labels, hrefs and the SVG path data (draw your own icon on an 8 by 8 grid; keep `shape-rendering="crispEdges"`).

## Behaviour
The script, demo only, moves `aria-current` to the clicked tile. Reduced motion stops the hover bob. Nothing is stored.

## Accessibility
Icons are `aria-hidden`; each link is named by its visible label. Hover and keyboard focus look the same, and focus adds a dashed outline. The bob is a two-step hop, well under three per second.

## Remix ideas
- Swap icons for tiny food items for a recipe site.
- A single column down a sidebar with 24px icons.
- Monochrome pea-soup handheld greens with a wiggling pointer hand.
