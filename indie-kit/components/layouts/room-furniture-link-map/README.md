# Room map (furniture links)
A cosy drawn bedroom where each piece of furniture is a link: desk, fridge, sofa, wardrobe, mirror and window.

## What it is
A whole-page layout: a header, a CSS-drawn room and a footer. Every object in the room is a navigation link, labelled when hovered or focused.

## Seen on
[mism4tchedsocks.neocities.org](https://mism4tchedsocks.neocities.org/): furniture used as site navigation. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-room-furniture-link-map` - page shell and tokens
- `__header`, `__title`, `__hint`
- `__room` - the scene, with `__wall`, `__floor`, `__rug`
- `__item` + `--window`, `--mirror`, `--wardrobe`, `--desk`, `--fridge`, `--sofa`; each has `__art` and `__tag`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-wall-stripe` | wallpaper |
| `--ik-floor`, `--ik-floor-line` | floor |
| `--ik-wood` | trim and header |
| `--ik-ink`, `--ik-paper` | outlines, labels |
| `--ik-accent` | focus ring |
| `--ik-hover-lift` | hover speed |
| `--ik-font` | font |

Slots: title, hint, each link's `href` and label, footer.

## Behaviour
No script. Furniture lifts and shows its label on hover or focus. Reduced motion removes the lift and fade.

## Accessibility
Real links with descriptive `aria-label`s, visible focus ring, nav landmark. Labels never depend on hover alone for screen readers.

## Remix ideas
- A spooky attic with a trunk, a candle and a coffin-shaped wardrobe.
- A pixel-art dorm room with a posters wall.
- A kitchen where the fridge, oven and window lead to recipes, notes and photos.
