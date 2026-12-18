# Collection shelf
A wooden display cabinet of eight hand-drawn teapots; pick one and its plaque tells the story.

## What it is
Show off a collection (teapots here, but pins, cassettes or shells work) on shelves with labels. Choosing an item lights it up and writes its story on the brass-style plaque below.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [jadeeverstone.com](https://jadeeverstone.com/) - Featured zine with thumbnail, blurb and store link.
- [meowco.neocities.org](https://meowco.neocities.org/) - My TCG partners list naming cards by set.
- [numbersstory.com](https://numbersstory.com/) - View All Characters and Latest Literature links to collections.
- [soapbubbleseal.net](https://soapbubbleseal.net/) - Topic pages for wardrobe, coordinates, spotlights, stationery, a database and a minidisc gallery.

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
