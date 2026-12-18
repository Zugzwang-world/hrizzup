# Postage stamps (99x56 set)
Six landscape postage stamps with punched perforated edges, tiny CSS pictures and a click-to-cancel postmark.

## What it is
A family of stamps at a 99:56 landscape ratio. The perforation is a real mask, so the holes show whatever page is behind. Each variant paints its own little picture (pine hills, lighthouse, fox, night sky, tram, flower) with gradients and `clip-path`. Clicking a stamp stamps a wavy-lined postmark across it.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [y2kid.xyz](https://y2kid.xyz/) - About sixty small stamp and badge images in a dense grid.
- [cco0orn.neocities.org](https://cco0orn.neocities.org/) - Stamps that double as links to the owner's other accounts, with a click-to-visit note.
- [fairygore.neocities.org](https://fairygore.neocities.org/) - Stamp and sticker image grid.
- [isntreal.neocities.org](https://isntreal.neocities.org/) - Collection of anime character stamps.
- [kopawz.neocities.org](https://kopawz.neocities.org/) - Stamp Hoard and Button Hoard pages.
- [mimikitty49.neocities.org](https://mimikitty49.neocities.org/) - Row of about ten small mixed-format stamps, unlinked.

## Anatomy
- `.ik-stamps-99x56-set` - root, one per stamp; variants `--pine`, `--sea`, `--fox`, `--moon`, `--tram`, `--bloom`
- `__paper` - the paper layer (its mask punches the left and right holes; the root's mask punches top and bottom)
- `__art` - the picture window
- `__value`, `__name` - denomination and caption
- `__mark` - the postmark

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-font` | paper, outlines, lettering |
| `--ik-perf`, `--ik-pitch` | hole radius and spacing |
| `--ik-mark` | postmark ink |
| `--ik-hue-a`, `--ik-hue-b` | per-variant colours |
| `--ik-speed` | transition time |

Slots: value, name, `aria-label`, and the variant class. To add a stamp, copy one item and add a variant that styles `__art::before` and `::after`.

## Behaviour
The script toggles `aria-pressed` on click; CSS shows or hides the postmark. Nothing is stored. Reduced motion removes the transitions.

## Accessibility
Stamps are buttons with a spoken description; the postmark is `aria-hidden`; focus is outlined. Colour is never the only information.

## Remix ideas
- Airmail-striped border and a blue-and-red cancel for a travel blog.
- Pixel-art stamps with a hard-edged 8-bit perforation.
- Seed-packet stamps with botanical pictures for a gardening log.
