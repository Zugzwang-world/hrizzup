# Dress-up doll
A paper doll built from stacked CSS layers, with hair, top, bottoms, shoes and extras you can mix and recolour.

## What it is
Poppy stands in a little scene while a panel of rounded buttons changes her hairstyle, clothes and accessories, and colour dots recolour each piece. "Surprise me" picks a random outfit and "Reset" puts her back. Your outfit is remembered.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [nukochannel.neocities.org](https://nukochannel.neocities.org/) - Dress-Up page linked in nav.

## Anatomy
- `.ik-dress-up-doll` - root, carries the colour tokens
- `__stage-box` with `__name` and `__doll` (a stack of `__l` layers; those with `data-slot` and `data-opt` are shown or hidden)
- `__panel` with five `__group` blocks (`data-slot`), each with `__label`, `__opts` buttons and `__swatches`
- `__actions` with two `__act` buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-paper`, `--ik-ink` | card colour and outlines |
| `--ik-skin`, `--ik-skin-dark` | skin tones |
| `--ik-hair-c`, `--ik-top-c`, `--ik-bottom-c`, `--ik-shoes-c`, `--ik-extra-c` | colours of each piece (the script writes these) |
| `--ik-accent` | selected button colour |

Slots: the name, option buttons per group, and the `PALETTES` in `script.js`. To add a piece, add a layer with `data-slot` and `data-opt` plus its CSS, and a matching button.

## Behaviour
Choosing an option sets `hidden` on layers whose option does not match, and writes the chosen colour into a custom property. Choices are saved in `localStorage` as `ik:dress-up-doll`. Nothing animates.

## Accessibility
The doll is described as an image, every control is a real button with `aria-pressed`, and swatches carry labels. Focus rings are visible.

## Remix ideas
- A pixel-art fantasy knight with armour sets and capes.
- A gothic doll with lace, boots and a bat-wing extra.
- A pet-dress-up variant where the doll is a cat.
