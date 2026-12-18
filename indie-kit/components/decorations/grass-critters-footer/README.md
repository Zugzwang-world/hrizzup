# Grass critters footer
A page footer of three layers of zigzag grass with a crawling snail, a wandering ladybug, a bee and a frog button that hops when poked.

## What it is
A sunny meadow along the bottom of the page. The grass is just gradients with zigzag tops in three depths. Small characters live between the layers; the frog is a button, so visitors (and keyboards) can make it jump.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-grass-critters-footer` - root `<footer>`; `data-ik-hop` is the auto-hop interval in milliseconds
- `__sky`, `__sun`, `__cloud`, `__bee` - the sky scene
- `__meadow` - the lower band: a `__field` (grass and critters, which stand on its bottom edge) above the `__ground` strip
- `__blades` (`--back`, `--mid`, `--front`) - the grass layers
- `__critters` with `__snail`, `__ladybug`, `__frog`, `__sign` - the residents
- `__ground`, `__text`, `__links` - the footer content

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom` | sky gradient |
| `--ik-grass-back`, `--ik-grass-mid`, `--ik-grass-front` | grass layers |
| `--ik-ground`, `--ik-ink` | soil strip and its text |
| `--ik-outline` | critter outlines |
| `--ik-frog`, `--ik-frog-dark`, `--ik-ladybug`, `--ik-snail-shell`, `--ik-snail-body` | critter colours |
| `--ik-font` | font stack |
| `--ik-crawl-time` | snail speed |

Slots: footer text, links, the sign, and `data-ik-hop`.

## Behaviour
The snail crosses the page every 46 seconds, the ladybug wanders, the bee loops and clouds drift, all with CSS. The script makes the frog hop when poked and by itself every few seconds; it pauses while the tab is hidden. Nothing is stored. Reduced motion stills everything and disables hopping.

## Accessibility
Decorative critters are `aria-hidden`. The frog is a button with a descriptive label and visible focus. Footer text sits on a dark ground strip with high contrast; the current link is marked with `aria-current`.

## Remix ideas
- Autumn leaves instead of grass blades with hedgehogs and a scarecrow.
- Underwater seagrass with a crab and drifting jellyfish.
- Night meadow with fireflies, a sleeping fox and a crescent moon.
