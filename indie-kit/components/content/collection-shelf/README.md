# Collection shelf
A wooden display cabinet of eight hand-drawn teapots; pick one and its plaque tells the story.

## What it is
Show off a collection (teapots here, but pins, cassettes or shells work) on shelves with labels. Choosing an item lights it up and writes its story on the brass-style plaque below.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-collection-shelf` - root and tokens
- `__title`, `__sub` - heading and caption
- `__case` - the cabinet with `__row` shelves
- `__item` - a button holding an inline SVG and a `__label`; `data-ik-name` and `data-ik-note` carry the story
- `__plaque` with `__name` and `__note` - the readout

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-wood`, `--ik-wood-dark`, `--ik-wood-light` | shelf wood |
| `--ik-back` | back panel |
| `--ik-text` | text |
| `--ik-plaque`, `--ik-plaque-text` | plaque |
| `--ik-glow` | selected highlight |

Slots: each item's drawing, label and story. Add items by copying an `li`.

## Behaviour
Click or press an item to select it; click it again to clear. The first item is selected on load unless `data-ik-start="none"`. Nothing is stored.

## Accessibility
Toggle buttons with `aria-pressed`, a polite live plaque, visible focus. Hover lift is removed for reduced motion.

## Remix ideas
- A glass-front curio cabinet with a velvet lining for gemstones.
- A pixel-art game-cartridge shelf.
- A bookshelf of spines where picking one tilts it out.
