# Radial fan-out menu
A glowing core button that fans seven round links out into a circle, with a spinning ring and a live label in the middle.

## What it is
A circular menu: press the core and the items spring out around it like a dial. Hovering or focusing an item writes its name in the core. The current page is ringed in magenta and named underneath.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-radial-menu` - root; gets `--open` when fanned out; reads `data-ik-start` (angle of first item) and `data-ik-open="true"` (start fanned out)
- `__hint`, `__where` - text above and below
- `__wheel` - square box the circle sits in, holding `__ring` decorations
- `__items`, `__item`, `__link` (with `__glyph` and `__name`) - one disc per section
- `__core` and `__corelabel` - the centre button and its label

## Customise
| Token | Controls |
|---|---|
| `--ik-radius` | distance of the items from the centre |
| `--ik-item-size`, `--ik-core-size` | disc sizes |
| `--ik-bg` | disc fill |
| `--ik-neon`, `--ik-neon-2` | glow colours |
| `--ik-text`, `--ik-font` | text |
| `--ik-open-time` | fan-out time |

Slots: add or remove `li` items, the script spaces any number evenly; `data-ik-start` sets where the first item sits (-90 is the top).

## Behaviour
On load the script writes each item's angle as `--ik-cos`, `--ik-sin` and its order `--ik-i` (used for the stagger). The core toggles the open class. Choosing an item marks it current, closes the wheel and returns focus to the core. Nothing is stored. The wheel size follows the smaller of the window's width and height, so it fits phones. Reduced motion drops the spring, the stagger and the ring spin.

## Accessibility
The core is a real button with `aria-expanded`; items are links that are removed from the tab order while closed. Arrow keys move around the wheel, Esc closes. Names are always readable text, not only icons. The core label is a polite live region.

## Remix ideas
- A half-circle fan along the bottom edge for thumbs, in soft pastel.
- A pie-menu in wood and brass like a ship's wheel, each spoke a link.
- Spooky seance board: items are candles around a planchette that moves to the focused one.
