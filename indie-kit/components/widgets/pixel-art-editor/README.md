# Pixel art editor
A 16 by 16 sprite editor with pencil, eraser, bucket, dropper, mirror mode and a live preview.

## What it is
A chunky dark editor for making tiny sprites. Paint on a magnified grid, watch the real-size preview update, and your sprite is remembered in the browser.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pixel-art-editor` - root; `data-ik-size` sets the grid size (default 16)
- `__bar` with `__title` and `__hint`
- `__tools` - `__tool` toggle buttons including the Mirror toggle
- `__canvaswrap` - checkerboard behind `__canvas`, plus the keyboard `__cursor`
- `__side` - `__previews` (`__preview--big`, `--small`), `__palette` of `__swatch` buttons, `__act` buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | UI font |
| `--ik-bg`, `--ik-panel` | window and button colours |
| `--ik-edge`, `--ik-hi` | dark outline and light bevel |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-text` | active tool and heading |
| `--ik-check-a`, `--ik-check-b` | transparency checkerboard |

Slots: title and hint text, the `PALETTE` and `SAMPLE` arrays in script.js, grid size.

## Behaviour
Click or drag to paint; the bucket fills a connected area; the dropper picks a colour from the canvas; Mirror paints the matching pixel on the other side. Every change saves the grid to `localStorage` under `ik:pixel-art-editor`. No animation.

## Accessibility
Tools are toggle buttons with `aria-pressed`. The canvas is focusable: arrow keys move a white-and-black cursor and Enter or Space paints with the current tool. Status text is polite. Palette swatches are named buttons.

## Remix ideas
- A pea-green handheld-LCD four-colour editor with a fixed palette.
- A 32 by 32 pixel-badge maker for webring buttons.
- A bead-pattern editor with round dots and a printed grid.
