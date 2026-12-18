# Adoptables grid
A grid of cute adoptable pals; adopt one to mark it yours and get a copyable code snippet for your own page.

## What it is
The adoptables page: a shelf of little creatures drawn by the site owner, each waiting to be adopted. Adopting marks the pal as yours and shows a snippet to paste on your own site.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [blinkie-net.neocities.org](https://blinkie-net.neocities.org/) - Animated censor-bar badge linking to an adoption page.
- [dreamy.neocities.org](https://dreamy.neocities.org/) - Adopts section in the art nav.
- [sakuraducky.neocities.org](https://sakuraducky.neocities.org/) - Adoptables as a top-level section.
- [thegardenofmadeline.neocities.org](https://thegardenofmadeline.neocities.org/) - Adopts section of clown images.

## Anatomy
- `.ik-adoptables-grid` - root and tokens
- `__head`, `__title`, `__sub`
- `__grid` of `__pet` cards: `__art` (inline SVG), a heading, `__meta`, and a `__btn` that the script adds
- `__box`: `__line` with `__family`, `__code` textarea, `__copy` buttons, `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-paper`, `--ik-text` | panel and text |
| `--ik-accent`, `--ik-border` | buttons, heading, borders |
| `--ik-pet-bg`, `--ik-adopted-bg` | pet card and adopted card |
| `--ik-button-text` | button text |
| `--ik-hop-time` | hop animation |

Slots: each pet's `data-ik-id` and `data-ik-name`, its art and caption. Change `snippet()` in `script.js` to produce your real embed code.

## Behaviour
Adopt buttons are added by the script. Adopting stores the pet id in `localStorage` under `ik:adoptables-grid`, marks the card, makes the pet hop, and writes its code. "Copy code" uses the clipboard or selects the text. "Return all pals" resets. Reduced motion removes the hop.

## Accessibility
Buttons carry labels like "Adopt Mochi" and a pressed state. The code box is read-only and labelled. Status changes are announced politely.

## Remix ideas
- Pixel-art creatures on a CRT shop shelf with price tags in credits.
- Spooky graveyard "adopt a ghost" cards with candle lighting.
- Plant-shop version where each pal is a potted cutting with care notes.
