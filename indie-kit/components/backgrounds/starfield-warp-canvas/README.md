# Starfield (warp, canvas)
A canvas of stars streaming past the viewer, with an Engage warp button that stretches them into light streaks.

## What it is
The "flying through space" background. Each star has a position in 3D; every frame it moves toward the camera and is projected onto the canvas, leaving a short streak behind it. Pressing the button eases the speed up so the streaks stretch; pressing again slows the ship.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-starfield-warp-canvas` - root, tokens and `data-ik-*` settings
- `__canvas` - the full-bleed drawing surface (`aria-hidden`)
- `__card` - the sample content card (`__tag`, `__title`, `__text`)
- `__engage` - the warp toggle button; `__speed` - the live readout

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | space colour and the canvas fade |
| `--ik-star`, `--ik-star-hot` | star and streak colours |
| `--ik-hud`, `--ik-card-bg`, `--ik-card-text`, `--ik-font` | the card |
| `--ik-button-bg`, `--ik-button-text`, `--ik-readout` | button and readout |

Slots: card text, `data-ik-count`, `data-ik-cruise` (idle speed), `data-ik-warp` (warp speed). Colours are read from the tokens when the script starts.

## Behaviour
The script keeps an array of stars, redraws on `requestAnimationFrame` with a translucent fade for persistence, and eases speed toward the target. It pauses when the tab is hidden. Nothing is stored. With reduced motion the stars are drawn once; the button still toggles the readout and redraws longer streaks without movement.

## Accessibility
Canvas is decorative. The button toggles with Enter or Space and shows a visible focus ring; its state is in `aria-pressed` and the readout is a polite live region. Card text is high contrast on a dark panel.

## Remix ideas
- Hyperspace tunnel: radial blur, coloured rings, stars in warm oranges and magentas.
- A snowstorm seen from a sleigh: white flakes, slower speed, soft tails.
- Pixel arcade starfield: square 2px stars in three parallax layers and no streaks.
