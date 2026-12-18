# Icing-drip pixel title
A candy site-title heading with hard pixel shadow layers, a dripping icing band and twinkling sprinkles, all in CSS.

## What it is
The sweet banner at the very top of a small handmade homepage: your site's name in a fat stacked pixel shadow, sitting on a pastel plate with icing dripping off its top edge and a scatter of sprinkles above the name.

## Seen on
[peachnuts.neocities.org](https://peachnuts.neocities.org): the top of the page sets the site's sugary name as its main heading. Ours is an original rebuild of the idea, with our own code, art and text.

## Anatomy
- `.ik-icing-drip-pixel-title` - root plate, holds the tokens
- `__drip` - the icing band with drips, drawn with CSS gradients
- `__sprinkles` - inline SVG of little bars that twinkle slowly
- `__name` - the site name, the page's `h1`, with stepped pixel shadows
- `__tagline` - one short line under the name

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the name and tagline |
| `--ik-size` | size of the name |
| `--ik-text` | colour of the name |
| `--ik-shadow-1`, `--ik-shadow-2` | the stepped shadow layers and the plate's border |
| `--ik-plate` | the plate behind everything |
| `--ik-icing` | the icing band and drips |
| `--ik-tagline` | tagline colour |
| `--ik-sprinkle-a`, `--ik-sprinkle-b`, `--ik-sprinkle-c` | sprinkle colours |
| `--ik-twinkle-time` | how long one sprinkle twinkle takes |

Slots: the site name and the tagline.

## Behaviour
No script. The sprinkles fade gently in and out in three staggered groups; the drips and shadows are static. Long names wrap instead of overflowing.

## Accessibility
The name is a real `h1` and the tagline a plain paragraph; the drips and sprinkles are hidden from screen readers. With reduced motion the sprinkles stay still. The name and tagline sit at high contrast on the pale plate.

## Remix ideas
- Mint plate with chocolate icing and white sprinkles for a cafe-themed diary.
- Swap the icing for a wavy cloud band and use star-shaped sprinkles for a dreamy look.
- A small version as the header of a sidebar box.
