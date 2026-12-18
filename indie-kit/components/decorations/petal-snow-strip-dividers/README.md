# Petal and snow strip dividers
Dividers made from rows of tiny repeated pixel sprites, one strip per season, each blending the colours of the sections around it.

## What it is
Four strips of 8 to 10 pixel sprites repeated across the page: sakura petals and blossoms, snowflakes in two sizes, autumn leaves in three colours and a gem, star and heart strip. Each sprite bobs on its own rhythm. Each strip's background splits into the colour of the section above and below, so the sprites sit exactly on the seam.

## Seen on
[vanillamilkshake.neocities.org](https://vanillamilkshake.neocities.org/): repeated strips of petals, snowflakes and tiny pixel images used as dividers. Ours is an original rebuild of the idea, with our own sprites.

## Anatomy
- `.ik-petal-snow-strip-dividers` - root on each strip, with a kind (`--petals`, `--snow`, `--leaves`, `--gems`)
- `--from-*` and `--to-*` - the colour above and below the seam (`--from` and `--to` custom properties)
- `__sp` - one sprite, with a size (`--s`, `--m`, `--l`) and colour variant (`--v1` to `--v3`)
- `__o`, `__c1` to `__c4` - outline and fill classes inside the SVG

## Customise
| Token | Controls |
|---|---|
| `--ik-size` | size of one art pixel |
| `--ik-gap` | space between sprites |
| `--ik-bob`, `--ik-bob-height` | bobbing speed and distance |
| `--ik-c1` to `--ik-c3` | fill, highlight, accent |
| `--ik-ink` | outlines |

Slots: the sprite sequence (repeat any `__sp` span), the `aria-label`, and the `--from` and `--to` colours.

## Behaviour
CSS only. Sprites bob by a few pixels at slightly different times, and a hovered strip scatters its sprites up and down. With reduced motion everything is still.

## Accessibility
Each strip is a labelled separator; the sprites are hidden from assistive tech. Motion is slow and small and stops with reduced motion.

## Remix ideas
- A midnight set: fireflies, moths and crescent moons on a black page.
- Make the strips scroll slowly sideways like a ticker.
- Candy shop strips of lollipops, gumdrops and sprinkles.
