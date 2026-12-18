# Lace and butterfly dividers
A coordinated set of lace edges, a butterfly ribbon, a butterfly chain, a lace tile band and lace-cornered cards, all drawn in CSS and one SVG symbol.

## What it is
A matching kit for a dainty page: a scalloped lace edge for the top and bottom, a line-and-butterfly ribbon divider, a chain of seven fluttering butterflies, a woven lace tile band and cards with lace overlays in their corners. Everything shares the same few colours so the pieces look like one asset set.

## Seen on
- [dreamy.neocities.org](https://dreamy.neocities.org/) - lace overlays and butterfly dividers and tiles drawn from one coordinated asset set. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
Each item is its own root, `.ik-lace-butterfly-dividers`, with a modifier:
- `--edge` and `--scallop` - scalloped lace edges (the first also holds the butterfly `symbol`, `__defs`)
- `--ribbon` - `__line`, `__bf` (butterfly), `__line`
- `--chain` - a row of `__bf`
- `--tile` - woven lace band
- `--card` (and `--blue`) - lace-cornered card with `__title`

## Customise
| Token | Controls |
|---|---|
| `--ik-lace`, `--ik-lace-dark` | lace fill and outline |
| `--ik-wing`, `--ik-wing-2` | the two butterfly colours |
| `--ik-paper` | paper colour the scallops are cut from |
| `--ik-ink` | card text |
| `--ik-flap-time` | wing flap speed |

Slots: card text, the number of butterflies, and swap `--blue` on a card for a different palette. Keep the `symbol` block once per page; `use href="#ik-lbd-wing"` draws a butterfly anywhere.

## Behaviour
No script. Butterflies flap with a gentle CSS scale; reduced motion holds them still.

## Accessibility
Dividers carry `role="separator"` and the art is hidden from screen readers. Card text keeps strong contrast. Nothing flashes.

## Remix ideas
- A midnight version with silver lace and moth wings.
- Autumn leaves in place of butterflies, with torn-paper edges.
- Pixel-art butterflies on a lace tile for a retro bedroom page.
