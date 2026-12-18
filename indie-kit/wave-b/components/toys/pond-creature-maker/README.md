# Pond creature maker
Make-your-own pet toy: pick a colour, a topper and a face for a round pond critter, name it and hatch it; your last one is remembered.

## What it is
A tiny "make your own pet" page in one card. A round, glossy critter sits in a pond; radio buttons swap its body colour, what grows on its head (a sprout, horns or a fin) and its face (curious, beaming or blep). Give it a name, press **hatch it!**, and it hops while a line tells you what it already loves.

## Seen on
- [knoxstation.neocities.org](https://knoxstation.neocities.org): the home page links to a make-your-own pet page; this is our own creature and our own take on the idea.

## Anatomy
- `.ik-pond-creature-maker` - root; holds the tokens and the current choice as `data-ik-colour`, `data-ik-head`, `data-ik-face`
- `__title` - heading
- `__pond` and `__art` - the pond and the inline SVG critter (`__creature`, `__blob`, `__belly`, `__gloss`)
- `__head--leaf`, `__head--horns`, `__head--fin` - toppers; `__face--round`, `__face--happy`, `__face--blep` - faces (all `__part`, shown by the root's data attributes)
- `__controls` - the form: `__group` fieldsets, `__swatch` colour labels, `__name` field, `__hatch` button
- `__result` - the announcement line

## Customise
| Token | Controls |
|---|---|
| `--ik-panel` | card background and highlights |
| `--ik-ink` | text, outlines, eyes |
| `--ik-water` | pond water |
| `--ik-accent`, `--ik-accent-ink` | sprout, hatch button and its text |
| `--ik-swatch-1` to `--ik-swatch-4` | the four body colours |
| `--ik-creature` | current body colour (set from the chosen swatch) |
| `--ik-font` | font |
| `--ik-radius` | card corners |
| `--ik-hop-time` | hatch hop length |

Slots: the title, colour, topper and face names, the default name, and the liked-things list in `script.js`. Add a topper or face by drawing a new `__part` group and a radio with the matching value.

## Behaviour
Changing any radio updates the root's data attributes, and CSS shows the matching parts. Hatching prevents the form from submitting, writes the result line, plays a squash-and-hop once and saves the choice and name in `localStorage` under `ik:pond-creature-maker` (inside try/catch), so the critter is waiting next visit. With reduced motion there is no hop.

## Accessibility
Native radio groups with legends work with arrow keys; the name field has a label; the hatch button is a real submit button with a visible focus ring. The SVG has `role="img"` and a label, and the result line is a polite live region. Dark navy text on pale panels stays well above 4.5:1.

## Remix ideas
- Spooky swamp version: murky greens, bat-wing toppers, glowing eyes and a cauldron instead of a pond.
- Pastel bakery: the critter becomes a dumpling in a steamer basket with sprinkle and cherry toppers.
- Pixel adopt page: draw the parts as box-shadow pixel art and add a "copy code to adopt" box under the result.
