# Product gallery tags
A shop shelf of layout thumbnails with free or premium stickers, a blurb, view demo and get code buttons, and a working filter.

## What it is
A catalogue for things you give away or sell, such as website templates. Each card has a wireframe thumbnail made from four CSS blocks, a slanted tag, a short pitch and two buttons.

## Seen on
- [itinerae.shop](https://itinerae.shop/): layout thumbnails with free and premium tags, a blurb, and view demo and get code buttons. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-product-gallery-tags` - root
- `__head`: `__title`, `__sub`, `__filters` with `__chip` buttons
- `__grid` of `__card` items (`data-kind="free|premium"`), each with `__thumb` (`--a` to `--d`), `__tag`, `__name`, `__blurb`, `__actions` and `__btn` links

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-card`, `--ik-ink` | paper, card and outline colours |
| `--ik-free`, `--ik-premium` | tag colours |
| `--ik-main` | main button |
| `--ik-line` | outline weight |
| `--ik-font` | font |
| `--ik-hover-time` | card lift |

Slots: add cards by copying a `__card`; set `data-kind`.

## Behaviour
The chips hide cards whose `data-kind` differs. Demo links are prevented from jumping. Nothing is stored. Reduced motion removes the hover lift.

## Accessibility
Chips are real buttons with `aria-pressed`; links are real anchors; thumbnails are hidden from assistive tech.

## Remix ideas
- Trading-card stickers with holographic premium tags.
- Dark editor look with code snippet previews.
- A clothes-line of polaroid thumbnails pinned with clips.
