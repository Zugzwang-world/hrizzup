# Holiday bulb, glitter and berry dividers
Three animated section dividers in pure CSS: a string of glowing bulbs, a glittering ribbon and a row of rainbow strawberries.

## What it is
The kind of decorative line people drop between entries on a festive personal page. All three are made from CSS shapes and gradients, so no image or GIF files are needed. The bulbs take turns glowing, the glitter drifts and twinkles, and the strawberries bob while their colour wanders round the rainbow.

## Seen on
- [artwork.neocities.org](https://artwork.neocities.org/): Christmas lights, glitter and rainbow strawberry GIF dividers. Ours is an original rebuild of the idea in CSS, with our own art.

## Anatomy
- `.ik-holiday-bulbs-glitter-berry-dividers` - root of each divider, with the modifier `--bulbs`, `--glitter` or `--berries`
- `--bulbs`: sixteen `__bulb` spans, each drawing its own wire swag and glass bulb
- `--glitter`: nine `__spark` stars over a dotted, drifting background
- `--berries`: eleven `__berry` spans, each with a `__fruit` that cycles its hue

## Customise
| Token | Controls |
|---|---|
| `--ik-bulb-1` to `--ik-bulb-4` | the four bulb colours, repeating along the string |
| `--ik-wire` | wire and socket colour |
| `--ik-glitter-1` to `--ik-glitter-3` | the three glitter dot colours |
| `--ik-berry`, `--ik-leaf`, `--ik-seed` | strawberry flesh, leaf and seeds |
| `--ik-speed` | base animation time |
| `--ik-height` | height of one divider |

Slots: the number of `__bulb`, `__spark` and `__berry` spans (add or remove freely).

## Behaviour
No script. Bulbs fade at about 0.3 times a second, sparks twinkle once per `--ik-speed`, berries bob and slowly cycle hue. With reduced motion every animation stops and the dividers sit still. Phones show fewer items so nothing overflows.

## Accessibility
Dividers are `role="separator"` and `aria-hidden`, so screen readers skip them. Nothing flashes quickly; no text is inside them.

## Remix ideas
- A spooky version: orange and purple bulbs, cobweb glitter, and drifting bats.
- Pastel springtime: cherry blossoms and tulips instead of bulbs and berries.
- Swap the strawberries for sushi, planets or tiny frogs by changing `__fruit`'s shape.
