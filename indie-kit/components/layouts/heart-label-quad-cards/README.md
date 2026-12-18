# Heart-label quad cards
Four equal linked cards in a two-by-two grid with looping thumbnails and heart-framed lowercase labels.

## What it is
A cute front door for a small site: four big square-ish cards, each with a tiny animated scene made of CSS only (drifting clouds, twinkling stars, swaying flowers, bouncing balls) and a label such as "♥diary♥".

## Seen on
- [cinni.net](https://cinni.net/theme/): a two-by-two grid of equal cards with animated thumbnails and lowercase labels framed by hearts. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-heart-label-quad-cards` - root, tokens
- `__head`, `__title`, `__lead` - heading
- `__grid`, `__item`, `__card` - list and link cards (`--sky`, `--night`, `--meadow`, `--candy`)
- `__thumb` - the animated scene and its parts (`__cloud`, `__kite` with its tail, `__string`, `__star`, `__moon`, `__zz`, `__flower` with stems, `__grass`, `__ball`, `__block`, `__shadow`)
- `__label`, `__heart` - the label with hearts
- `__note` - one small line under each label saying what lives in that corner

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | page font |
| `--ik-bg`, `--ik-text` | panel and text |
| `--ik-accent`, `--ik-border` | hearts, title shadow, outlines |
| `--ik-sky`, `--ik-night`, `--ik-meadow`, `--ik-candy` | card scene colours |
| `--ik-bounce` | bounce time |

Slots: title, lead line, four labels, their one-line notes and link targets, footer text.

## Behaviour
No script. Thumbnails loop in CSS; hovering or focusing a card tilts it and makes its hearts beat. Reduced motion freezes everything.

## Accessibility
Each card is a single link whose text is its label. Decorative parts are `aria-hidden`. Focus shows a dashed outline. Stacks to one column at very narrow widths.

## Remix ideas
- Four spooky cards: bat flapping, candle flicker, ghost floating, spider dropping.
- A pixel-art version with stepped animation and chunky borders.
- Six cards in a 3x2 grid for a bigger site.
