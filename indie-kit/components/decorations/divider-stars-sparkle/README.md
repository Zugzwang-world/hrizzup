# Star and sparkle dividers
Five night-sky dividers - a row of stars, glinting sparkles, a constellation, a flying comet and glitter dust.

## What it is
Dividers made of star-shaped masks with a slow shimmer sweeping through them. Choose one with a modifier class.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [fuchi.neocities.org](https://fuchi.neocities.org/) - Animated sparkle GIF with a text emoticon line as divider.
- [gamera.neocities.org](https://gamera.neocities.org/) - Star-glyph divider rows around nav.
- [joroki.neocities.org](https://joroki.neocities.org/) - Three-star glyph divider lines.
- [mimikitty49.neocities.org](https://mimikitty49.neocities.org/) - Horizontal star GIF divider.
- [plasticdino.net](https://plasticdino.net/) - Two pastel star gif dividers separating sections.

## Anatomy
- `.ik-divider-stars-sparkle` - the separator `div`; holds the tokens (default look: five-point stars)
- `--sparkle`, `--constellation`, `--dust` - other mask tiles
- `--comet` - a hairline with a streak (`::before`) that flies across
- `__panel`, `__title`, `__text`, `__note` - demo copy only

## Customise
| Token | Controls |
|---|---|
| `--ik-ink` | main colour |
| `--ik-ink-2` | the bright shimmer colour |
| `--ik-shape` | mask tile (inline SVG) |
| `--ik-tile-w`, `--ik-tile-h` | size of one repeat; divider height |
| `--ik-width` | divider width |
| `--ik-gap` | space above and below |
| `--ik-shimmer` | seconds per shimmer sweep |

Slots: none.

## Behaviour
CSS only. The shimmer slides a highlight across once every few seconds; the comet crosses once every six. Reduced motion stops both and parks the comet.

## Accessibility
`role="separator"`, no text, not focusable. Motion is slow (nothing near three flashes a second) and stops under reduced motion.

## Remix ideas
- Hand-drawn doodle stars in marker colours on lined paper.
- Cold blue snowflakes for a winter page, shimmering slowly.
- Golden fireflies drifting in a summer-night guestbook.
