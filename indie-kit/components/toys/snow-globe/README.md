# Snow globe
A glass snow globe with a tiny lit village: shake it, drag it or press the button and the snow swirls, then settles.

## What it is
A brass-necked globe on a wooden base, standing on a shelf beside a taped-up paper note. Inside: a night sky, a cottage with glowing windows and a smoking chimney, pine trees and a snowman, all inline SVG. A canvas on top holds a few hundred flakes that really lie on the snowy ground until you disturb them.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-snow-globe` - root, holds the tokens, the shelf plank and `data-ik-flakes`
- `__piece` - globe plus base; the script wobbles it while you shake or drag
- `__sphere` - the button that is the glass ball; contains `__scene` (sky, SVG village and the `__snow` canvas) and `__glass` (highlights)
- `__neck`, `__base`, `__plaque` - brass ring, wooden base and engraved plate
- `__card` - the note: `__title`, `__text`, `__status`, `__tally`, `__buttons` (`__shake`, `__settle`), `__hint`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | note and plaque font |
| `--ik-sky-top`, `--ik-sky-bottom` | sky gradient inside the globe |
| `--ik-flake` | snowflake colour (read by the canvas) |
| `--ik-ground`, `--ik-roof`, `--ik-glow` | snow ground, roof and window colours |
| `--ik-wood`, `--ik-wood-dark`, `--ik-brass` | base, shelf and plaque |
| `--ik-paper`, `--ik-ink`, `--ik-accent` | note paper, text and red accents |

Slots: plaque text, the note's title, text and hint, `data-ik-flakes` (40 to 600), the status sentences at the top of `script.js`, and the SVG village. If you redraw the hills, keep the `GROUND` points in `script.js` in step with the ground path.

## Behaviour
Press the globe, Enter or Space, or "Shake it!" to shake: the globe jitters for under a second, the flakes are thrown up and then drift down over several seconds, piling on the ground line again. Dragging the globe tilts it and stirs the snow in proportion to how fast you move. "Let it settle" drops everything instantly. The shake count is kept in `localStorage` under `ik:snow-globe`. The frame loop runs only while flakes are moving or the globe wobbles. With reduced motion the globe does not move; a shake scatters the flakes once and they lie down again after two seconds, and the window glow and chimney smoke stop.

## Accessibility
The globe is a labelled button, so keyboard and touch users can shake it without dragging. The note's status line is a polite live region that changes only when the weather changes. Nothing flashes; the window glow is a slow fade that stops under reduced motion.

## Remix ideas
- A tropical globe: palm trees, a beach hut, sand-coloured "flakes" and a turquoise sky.
- An outer-space globe with a little rocket station and glittering star dust instead of snow.
- A haunted-house globe with drifting ash and a window that flickers when you shake it.
