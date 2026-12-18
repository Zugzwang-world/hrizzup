# Sticker pack
Six die-cut stickers with a white edge that you can drag around a laptop lid and peel off.

## What it is
A board of original vinyl-style stickers (toast, cool star, mushroom, cassette, rain cloud, sleepy moon), each drawn as inline SVG. A stack of white drop-shadows makes the die-cut border follow each shape. Drag to reposition, click or press Enter to peel a sticker up into a lifted, tilted state, and click again to stick it down.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [caehdus.neocities.org](https://caehdus.neocities.org/) - Header cluster of a butterfly, stars, flower and animated title, and a row of four stickers under the thoughts heading.
- [frammyjammy.com](https://frammyjammy.com/) - Rows of sticker images used as section decoration.
- [fuchi.neocities.org](https://fuchi.neocities.org/) - Sticker graphic linking out to a sticker-book site.

## Anatomy
- `.ik-sticker-pack` - the root; `data-ik-step` sets the arrow-key step in percent
- `__board` - the lid the stickers live on
- `__sticker` - a `<button>` holding one inline SVG; position set by `--x`, `--y`, size by `--w`, tilt by `--r`
- `__sticker--peeled`, `__sticker--drag` - state classes added by the script
- `__status` - polite live message; `__reset` - puts everything back
- `__title` - demo heading

## Customise
| Token | Controls |
|---|---|
| `--ik-board`, `--ik-board-2` | lid colours |
| `--ik-paper` | colour of the die-cut border |
| `--ik-cut` | thickness of the die-cut border |
| `--ik-lift` | how far a peeled sticker rises |
| `--ik-accent` | focus outline colour |
| `--ik-font` | font stack |
| `--ik-height` | height of the lid |

Slots: add a sticker by copying a `<button>`; set its `data-ik-name`, `--x`, `--y`, `--r`, `--w` and put your own SVG inside. Add its name to the `labels` list in `script.js` for friendly messages.

## Behaviour
Pointer drag moves a sticker (clamped to the lid), arrow keys nudge it, click or Enter/Space peels it. Positions are saved in `localStorage` under `ik:sticker-pack`; the reset button clears them. With reduced motion the lift and tilt happen instantly.

## Accessibility
Every sticker is a labelled button with a visible focus outline and keyboard movement. Changes are announced through a polite live region. Art is `aria-hidden`.

## Remix ideas
- Holographic foil stickers whose sheen shifts as you drag.
- A scrapbook with washi tape and snapshot photos instead of vinyl.
- A skateboard deck as the board, with grungy stickers.
