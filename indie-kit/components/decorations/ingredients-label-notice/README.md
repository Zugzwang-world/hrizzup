# Ingredients label notice
A food-packet "Site Facts" label that lists what a site contains and what it asks of the visitor.

## What it is
The technical notice many hand-made sites put at the door (autoplay sound, iframes, JavaScript, no ads, minimum width, recommended browser, not for young children) rebuilt as a nutrition-style label stuck to a cardboard box. Two rows check you live: your window width against the minimum, and whether your browser is fresh enough (a feature test for grid and aspect-ratio, never a brand sniff). A checkbox unlocks the "Enter the site" link.

## Seen on
[dokode.moe](https://dokode.moe/) shows a technical notice with this list of requirements. This is an original rebuild of the idea, with our own label design and copy.

## Anatomy
- `.ik-ingredients-label-notice` - root, tokens, `data-ik-min-width`
- `__title`, `__serving`, `__rule`, `__rule--fat` - heading, serving line and dividers
- `__list` and `__row` (with `--warn`, `--good`, and the script's `--ok` and `--bad`) - one fact per row
- `__live` - the yellow live message
- `__small`, `__agree`, `__enter` - small print, checkbox and gated link

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | label paper and print |
| `--ik-good`, `--ik-warn` | green and red row values |
| `--ik-accent` | the live message strip |
| `--ik-font` | label font |
| `--ik-rule` | thickness of the fat rule (3px to 10px) |

Slots: the rows and their values, `data-ik-min-width`, the small print.

## Behaviour
The script reads the window width and tests two CSS features on load and on resize (debounced), colours the two rows and writes a friendly verdict. The link stays disabled until the box is ticked. Nothing is stored. Reduced motion removes the nudge on the enabled link.

## Accessibility
Plain list markup, a polite live region for the verdict, and a native checkbox. The disabled link uses `aria-disabled` and explains itself when pressed. Text is near-black on cream.

## Remix ideas
- A medicine-leaflet version with small print columns and dosage jokes.
- A game-box rating sticker (E for Everyone, "contains autoplay").
- A shipping-crate stencil in spray paint colours.
