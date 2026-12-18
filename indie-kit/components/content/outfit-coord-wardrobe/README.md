# Wardrobe coordination catalogue
A notebook-page catalogue of outfits sorted by style tabs, with a paper-doll preview that changes colour when you pick one.

## What it is
A fashion diary page: choose a style tab, pick an outfit from the list and the little paper doll puts on its colours, with a note and four colour chips.

## Seen on
[tophatcats.neocities.org](https://tophatcats.neocities.org/): pages of wardrobe and outfit coordination collections by style. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-outfit-coord-wardrobe` - root and tokens
- `__head`, `__title`, `__sub` - page heading
- `__tabs`, `__tab` - style switcher
- `__list`, `__set`, `__pick` - outfit buttons (colours in `data-*`)
- `__stand`, `__doll`, `__card`, `__chips` - preview doll and description

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | page and text colour |
| `--ik-accent`, `--ik-accent-ink` | selected state |
| `--ik-line`, `--ik-tab` | borders and idle tabs |
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-pick-time` | colour fade speed |

Slots: add a tab plus `li` entries with the same `data-style`; set `data-top`, `data-bottom`, `data-shoes`, `data-extra`, `data-name`, `data-note`.

## Behaviour
Choosing a tab shows that style's outfits and wears the first. Choosing an outfit sets four custom properties on the root. It remembers the last outfit name in `localStorage` under `ik:outfit-coord-wardrobe`. Reduced motion removes the fades and slide.

## Accessibility
Tabs and outfits are buttons with `aria-selected` and `aria-pressed`. Visible focus outline. No flashing.

## Remix ideas
- A kawaii pastel closet with sparkle stickers on each doll.
- A dark gothic lookbook with a velvet page and silver type.
- A seasonal capsule wardrobe with a tab for each month.
