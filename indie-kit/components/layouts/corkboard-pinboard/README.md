# Corkboard pinboard
A cork notice board where sticky notes, polaroids, a ticket and a postcard are pinned, and can be dragged around.

## What it is
A scrapbook-like home page for a pottery studio: a taped title, paper navigation tags, and a responsive grid of pinned items, each slightly rotated and held by a coloured push-pin. Items can be dragged with a mouse or pen, or moved with arrow keys. "Tidy up" puts everything back.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-corkboard-pinboard` - root, cork surface and wooden frame
- `__head`, `__title`, `__nav`, `__tidy`
- `__board` - grid of `__item`s
- Item types: `__note` (`--yellow`, `--pink`, `--blue`), `__photo` (`__pic`, `__cap`), `__card`, `__ticket`, `__post` (`__stamp`)
- Per-item custom properties `--ik-rot` and `--ik-pin` set tilt and pin colour inline in the demo.

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | note handwriting font |
| `--ik-cork`, `--ik-cork-dark` | cork colours |
| `--ik-frame` | wooden frame |
| `--ik-ink` | text colour |
| `--ik-paper` | paper and card colour |
| `--ik-sticky`, `--ik-sticky-pink`, `--ik-sticky-blue` | sticky note colours |

Slots: title, nav links, the pinned items, the pin colour and tilt of each.

## Behaviour
Pointer drag moves an item and raises it above the others; arrow keys move the focused item by 12px (30px with Shift). "Tidy up" resets positions. Nothing is stored. Reduced motion removes the shadow transition.

## Accessibility
Items are focusable with labels; links inside stay clickable; the keyboard alternative to dragging is the arrow keys. On touch screens vertical drags scroll the page, so use arrow keys or horizontal drags to move items.

## Remix ideas
- A band flyer wall with torn paper and staples instead of pins.
- A dark detective board with red string between photos.
- A kitchen fridge door with magnets and a shopping list.
