# Pixel dividers
Six hand-pixelled horizontal rules (hearts, checker, zigzag, stars, vine, gems) drawn as masks, so one colour token recolours them.

## What it is
A family of section dividers. Each is a single `<hr>` whose shape is a tiny pixel tile repeated across, with a colour gradient showing through it. Pick a variant with a modifier class.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [zhongvie.neocities.org](https://zhongvie.neocities.org/) - Pixel-art hanging flowers between sections and a tree stump by the intro.
- [chicagosoftcore.net](https://chicagosoftcore.net/) - Two dotted divider images and a small mascot in footer.
- [lupinus.neocities.org](https://lupinus.neocities.org/) - Red line dividers between sections.
- [neonaut.neocities.org](https://neonaut.neocities.org/) - Succulent divider image.
- [scenemime.neocities.org](https://scenemime.neocities.org/) - Green button-pattern image used as section dividers.
- [seafare.neocities.org](https://seafare.neocities.org/) - Decorative GIF/image dividers with sea motifs (shells, sun).

## Anatomy
- `.ik-divider-pixel-set` - the `<hr>`; holds the tokens
- `--hearts`, `--checker`, `--zigzag`, `--stars`, `--vine`, `--gems` - variants that swap the tile and colours
- `__gallery`, `__title`, `__text`, `__tiny` - demo page copy only, not part of the divider

## Customise
| Token | Controls |
|---|---|
| `--ik-ink`, `--ik-ink-2` | the two colours of the gradient seen through the shape |
| `--ik-px` | size of one pixel (try 2px to 6px) |
| `--ik-tile-w`, `--ik-tile-h` | tile size in pixels (unitless; must match the shape) |
| `--ik-shape` | the mask tile, an inline SVG of rectangles |
| `--ik-width` | how wide the line is |
| `--ik-gap` | space above and below |

Slots: none; it is a line. Write your own tile by drawing pixels as `h1v1` squares in `--ik-shape`.

## Behaviour
No script, no motion. Pure CSS masks.

## Accessibility
`<hr>` is announced as a separator and is not focusable. The decorative shape has no text. Colours are decoration, not information.

## Remix ideas
- A row of tiny pixel cats walking in a line.
- Dithered sunset gradient behind a mountain-silhouette tile.
- Swap the tile for a chain of music notes on a band page.
