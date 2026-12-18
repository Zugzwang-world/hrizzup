# Places map with pins
An abstract chart of an invented archipelago with clickable pins and a note card for each place.

## What it is
A hand-drawn-looking sea chart made from one inline SVG, with teardrop pins laid over it. Click a pin (or use prev/next) and the card beside the map shows when you were there and a short note.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-places-map-pins` - root, holds the tokens
- `__head`, `__title`, `__sub`, `__count` - heading and pin count
- `__map` - frame holding `__art` (the SVG) and `__pins`
- `__pin-wrap` - positions a pin; set from its `data-ik-x` and `data-ik-y` (percent) of the map
- `__pin` - the button, with a visually hidden name in `__sr`
- `__card` - `__when`, `__place`, `__note`, and `__step` with `__btn` prev/next

## Customise
| Token | Controls |
|---|---|
| `--ik-frame`, `--ik-frame-edge` | outer paper frame |
| `--ik-ink` | text colour |
| `--ik-pin`, `--ik-pin-active` | pin and selected-pin colours |
| `--ik-card-bg` | note card background |
| `--ik-accent` | map border, title and button colour |
| `--ik-font`, `--ik-title-font` | font stacks |

Slots: the `PLACES` list in `script.js` (date, name, note), the pin positions (`data-ik-x`, `data-ik-y`) in the HTML, and the SVG art itself.

## Behaviour
Clicking a pin selects it and fills the card; prev/next wrap around. The selected pin bobs gently. Nothing is stored. To add a place, add a list item with the next `data-ik-place` number and a matching entry in `PLACES`. Reduced motion stops the bobbing and the pin growth transition.

## Accessibility
Each pin is a real button named after its place (hidden text), and the selected one has `aria-current`. The card is a polite live region. Prev/next give a keyboard path without aiming at pins.

## Remix ideas
- A night-sky star map where the pins are constellations.
- A pixel-art dungeon floor plan with treasure markers.
- A bus-route diagram with stops for the places on a road trip.
