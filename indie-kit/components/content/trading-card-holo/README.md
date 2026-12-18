# Trading card with holographic tilt
A collectible creature card that tilts toward the pointer while a rainbow, gold or cosmic foil slides across it.

## What it is
A showcase card for a character, a band member or a favourite thing. The card leans toward the pointer and a foil layer shifts with it, like tilting a real holographic card under a lamp.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-trading-card-holo` - root; `data-foil` is `rainbow`, `gold` or `cosmos`
- `__side` - the intro text and `__foils` buttons
- `__stage` - gives the card its 3D perspective
- `__card` - the tilting card (focusable); inside `__frame` (`__top`, `__art`, `__type`, `__move`, `__flavour` (italic flavour text), `__foot`), `__foil-layer` and `__glare`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-sans` | card font stacks |
| `--ik-border`, `--ik-card`, `--ik-ink` | border, face and text colours |
| `--ik-card-w` | card width |
| `--ik-foil-opacity` | foil strength |
| `--ik-ease` | how fast the card settles |

Slots: name, HP, artwork SVG, type line, moves, set number.

## Behaviour
Pointer position over the card sets `--ik-mx`/`--ik-my` (percent) and the tilt angles; updates are batched with `requestAnimationFrame`, and the card eases back when the pointer leaves. Arrow keys move the light when the card has focus. With reduced motion the card does not rotate; only the foil moves. Nothing is stored.

## Accessibility
The card has a descriptive label and keyboard control. Foil style buttons expose `aria-pressed`. The foil is blended on top of the card; dark ink on the cream face keeps text above 4.5:1 at rest.

## Remix ideas
- A pixel-art arcade card with a scanline foil.
- A gothic tarot card with silver foil and Latin captions.
- A kawaii sticker-sheet card with glitter instead of rainbow.
