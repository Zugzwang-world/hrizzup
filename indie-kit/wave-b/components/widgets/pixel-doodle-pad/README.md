# Pixel doodle pad
A tiny pixel drawing grid for visitors: candy colours, drag to paint, mirror and clear, a live actual-size preview, saved in the browser.

## What it is
A guest drawing corner for pixel-art sites. Visitors pick one of five sweet colours (or the rubber), click or drag across a small grid, and watch an actual-size preview of their sprite update beside it. "mirror" flips the drawing left to right, "clear" starts over, and the drawing is kept in their own browser for next time.

## Seen on
- [peachnuts.neocities.org](https://peachnuts.neocities.org): its mini blog asks visitors to make pixel art; this gives them somewhere to do it. Code, words and colours are our own.

## Anatomy
- `.ik-pixel-doodle-pad`: the card (root).
- `__title`, `__hint`: heading band and instructions.
- `__body`: wraps the grid and the side panel.
- `__grid` of `__cell` buttons (built by the script).
- `__side`: `__swatches` (radio inputs with `__chip` colour squares), `__preview` (a canvas at actual size, scaled up crisply), `__btn` buttons, `__status` line.

## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | pad and card background |
| `--ik-ink` | text and outlines |
| `--ik-accent` | title band, focus and status text |
| `--ik-c1` to `--ik-c5` | the five paint colours |
| `--ik-grid` | grid line colour |
| `--ik-font` | body font stack |
| `--ik-step` | pixel step of the notched border |

Slots: title and hint text, colour names in the labels (keep the values 0 to 5), and the grid size with `data-ik-size` (4 to 16).

## Behaviour
Builds the grid from `data-ik-size`, paints on click or drag (mouse, pen and touch), mirrors and clears, and redraws the preview canvas using the colour tokens. The drawing is saved in `localStorage` under `ik:pixel-doodle-pad:<instance>:<size>` inside try/catch, so it still works when storage is blocked. Nothing animates, so reduced motion only removes the button press nudge.

## Accessibility
Every square is a real button; the grid is one tab stop and the arrow keys move between squares, with Enter or Space to paint. Each square's label says its row, column and current colour. Colours are a radio group with a visible focus ring, and the status line is a polite live region.

## Remix ideas
- "Make it a Game Boy style pad: four shades of green, a chunky grey shell and an A button that paints."
- "Turn it into a stamp maker: 16x16 grid, ink colours, and the preview shown inside a perforated stamp edge."
- "Make it spooky: black paper, pumpkin and slime colours, and a tiny ghost that peeks over the grid."
