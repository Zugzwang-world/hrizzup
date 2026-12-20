# Animated heading link boxes
Menu links grouped under pages, shrines and elsewhere headings, each link paired with a tiny CSS-drawn animated friend.

## What it is
A soft, sugary menu in three boxes. Each box has a coloured heading, and each link in it has a 24px creature that never quite stops moving: a bouncing cherry, a wobbling cup, a pulsing heart, a spinning star, a drifting cloud, a rising bubble, a blinking eye and a twinkling sparkle.

## Seen on
- [vanillamilkshake.neocities.org](https://vanillamilkshake.neocities.org/): navigation grouped under headings for pages, shrines and off-site links, each paired with a tiny animated image.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-animated-heading-link-boxes` - root nav
- `__box` - one group, with variants `--pages`, `--shrines`, `--away`; `__h` - its heading
- `__list` and `__link` - the links
- `__tiny` - the animated friend, with a modifier per creature (`--cherry`, `--cup`, `--heart`, `--star`, `--cloud`, `--bubble`, `--eye`, `--sparkle`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-ink`, `--ik-line` | text and outline colours |
| `--ik-box` | box background |
| `--ik-pink`, `--ik-mint`, `--ik-sky` | accent per box |
| `--ik-hover` | link hover background |
| `--ik-speed` | base beat for all animations |

Slots: headings, link names, the creature class on each `__tiny`. Add a new one by drawing it with `::before` and `::after` and giving it an animation.

## Behaviour
No script. All motion is CSS and loops gently; hovering underlines the link with a wavy line in the box colour. Reduced motion stops every creature.

## Accessibility
Real links under real headings in one labelled nav. The creatures are empty `i` elements with no meaning. `aria-current` marks the page. No animation flashes: the quickest is a slow blink.

## Remix ideas
- Spooky version with a flickering candle, a bat and a ghost.
- Pixel arcade version with stepped sprite animations.
- Garden version with a swaying flower, a bee and a snail.
