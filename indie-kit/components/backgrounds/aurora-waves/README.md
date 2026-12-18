# Aurora waves
Northern-lights ribbons that sway over a starry sky and a snowy pine line, drawn on a canvas that pauses when hidden.

## What it is
A night-sky background. Each ribbon is a row of thin vertical curtains whose height, position and brightness follow overlapping sine waves; they are added together with the `lighter` blend so overlaps glow. Stars are CSS, the trees and cabin are inline SVG.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-aurora-waves` - root, tokens and `data-ik-*` settings
- `__stars` (and `--twinkle`) - CSS star layers
- `__canvas` - the aurora, drawn at half resolution and softened with a blur
- `__land` - SVG pines, snow and a cabin with a lit window
- `__card` - sample card: `__kicker`, `__title`, `__text`, `__links`

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-mid`, `--ik-sky-low` | sky gradient |
| `--ik-ribbon-1`, `--ik-ribbon-2`, `--ik-ribbon-3` | ribbon colours (use `#rrggbb`) |
| `--ik-land`, `--ik-snow`, `--ik-glow` | silhouettes, snow, window |
| `--ik-card`, `--ik-text` | card |
| `--ik-font` | font |

Slots: card text, `data-ik-ribbons` (1 to 5) and `data-ik-speed` (1 is calm).

## Behaviour
The script reads the ribbon colours from the CSS tokens, draws about 30 frames a second, and stops when the tab is hidden or the section scrolls out of view. With reduced motion it draws one still frame and redraws it on resize. Nothing is stored.

## Accessibility
The canvas is `aria-hidden`. The card text is pale on a dark translucent panel with blur behind it. Motion is slow and low-contrast; no flashing.

## Remix ideas
- Pink and gold dawn ribbons over a desert instead of snow.
- Pixel-art aurora: draw at 1/6 resolution and turn the blur off.
- Add a slow moon and a reflection of the ribbons on a still lake.
