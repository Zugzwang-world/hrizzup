# Flower garden footer
A page footer that is a cottage garden: a dusk sky, picket fence, fourteen swaying CSS flowers, a butterfly and a soil strip for links.

## What it is
Instead of a plain line of small print, the bottom of the page grows a garden. Flowers are single elements: the stem is the element, the bloom is a child whose petals are `box-shadow` circles (daisy and blossom), a clipped cup (tulip) or a cluster of bells.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-flower-garden-footer` - root `<footer>`; the sky is its background
- `__sky`, `__butterfly` - sun glow and the flying butterfly
- `__fence` - the picket fence
- `__beds` - the row of flowers; `__flower` with `--daisy`, `--blossom`, `--tulip` or `--bell`, and `__head` for the bloom
- `__soil`, `__text`, `__links` - the footer content on the soil strip

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom`, `--ik-sun` | the sky |
| `--ik-stem`, `--ik-stem-light` | greenery |
| `--ik-soil`, `--ik-soil-light`, `--ik-ink` | soil strip and its text |
| `--ik-pink`, `--ik-white`, `--ik-red`, `--ik-blue`, `--ik-centre` | the flower palette |
| `--ik-fence` | pickets |
| `--ik-font` | font stack |
| `--ik-sway-time` | sway speed |

Slots: footer text and links. Each flower's height, size and colour come from `--ik-h`, `--ik-b` and `--ik-petal`, set per flower in the CSS.

## Behaviour
No script. Flowers sway out of step, the butterfly crosses the sky every 16 seconds, and a hovered bloom swells. With reduced motion everything stands still and the butterfly rests mid-sky.

## Accessibility
Garden pieces are `aria-hidden`; the footer text is normal paragraph text on a dark soil strip with strong contrast; links have a focus ring and the current page is marked with `aria-current`.

## Remix ideas
- Autumn: sunflowers, fallen leaves and a scarecrow instead of daisies.
- Night garden: dark blue sky, glowing fireflies and moon flowers.
- Pixel-art flowers on a pea-green handheld LCD.
