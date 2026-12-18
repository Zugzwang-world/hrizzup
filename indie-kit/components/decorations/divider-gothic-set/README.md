# Gothic dividers
Five dark ornamental dividers - iron chain, thorny vine, bat flock, fangs and moon phases.

## What it is
Section breaks for a gothic or spooky page. Each is an SVG mask repeated across the width, filled with a metallic or glowing gradient. Pick one with a modifier class; the default is the chain.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [horrorgifs.neocities.org](https://horrorgifs.neocities.org/) - Free downloadable horror dividers and backgrounds.
- [wygolvillage.neocities.org](https://wygolvillage.neocities.org/) - Repeating rose and bat dividers, chains, torches, swords, skulls.

## Anatomy
- `.ik-divider-gothic-set` - the separator `div` (chain by default); holds the tokens
- `--thorns`, `--bats`, `--fangs`, `--moons` - other tiles and colours
- `__page`, `__title`, `__text`, `__note` - demo copy only

## Customise
| Token | Controls |
|---|---|
| `--ik-ink`, `--ik-ink-2` | top and bottom colour of the vertical gradient |
| `--ik-glow` | colour of the soft halo (transparent for none) |
| `--ik-shape` | mask tile (inline SVG) |
| `--ik-tile-w`, `--ik-tile-h` | one repeat; also the height of the divider |
| `--ik-width` | divider width |
| `--ik-gap` | space above and below |

Slots: none.

## Behaviour
No script, no motion.

## Accessibility
`role="separator"`, no text, not focusable. The glow is a decorative shadow.

## Remix ideas
- Candle-wax drips running down from the line, in cream.
- Rusty iron chain on a steampunk page, with a faint grain.
- Pastel "pastel goth" bats in pink and mint with tiny hearts.
