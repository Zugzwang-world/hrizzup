# Push pins and paper clips
A corkboard of notes held by glossy push pins, a paper clip and a binder clip; pull a pin and the note swings or drops.

## What it is
Fasteners drawn in CSS and inline SVG, plus a tear-off-tab flyer and a doodled choir note: round push pins in three colours with a highlight and a cast shadow, a bent-wire paper clip and a black binder clip. The pins are buttons: pull one from a two-pin note and it swings from the other; pull both and it drops.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pins-and-clips` - root, holds tokens
- `__cork` - the board (grid of cards)
- `__card` - a note (`--flyer`, `--lost`, `--photo`, `--menu`, `--tabs`, `--doodle`)
- `__tabs` - a row of tear-off tabs along a flyer's foot, one already torn (`is-gone`)
- `__doodle` - a small inline SVG drawing on a clipped note
- `__pin` - push pin button; colours `--red`, `--blue`, `--yellow`; sides `--l`, `--r`
- `__clip` - inline SVG paper clip; `__binder` - binder clip
- `__reset` - pins everything back

## Customise
| Token | Controls |
|---|---|
| `--ik-cork`, `--ik-cork-dark`, `--ik-frame` | board surface and frame |
| `--ik-paper`, `--ik-ink`, `--ik-font` | notes |
| `--ik-pin-red`, `--ik-pin-blue`, `--ik-pin-yellow` | pin head colours |
| `--ik-metal` | wire clips |

Slots: board title, note content, and which fastener goes on which card. A new pin colour is one modifier with a `background-color`.

## Behaviour
Clicking a pin toggles `aria-pressed`; the script then sets `is-hanging` or `is-dropped` on the card. Nothing is stored. Reduced motion removes the swing animation.

## Accessibility
Pins are real buttons with labels; the clip pictures are `aria-hidden`; the photo has a text description. Focus ring is white on the dark cork.

## Remix ideas
- A felt board with gold thumbtacks for a gothic "wanted" wall.
- Neon magnets on a fridge door instead of pins.
- Tiny pixel-art pins on a dark blueprint corkboard.
