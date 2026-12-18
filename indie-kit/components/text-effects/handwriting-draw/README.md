# Handwriting draw-on
A hand-drawn word whose SVG strokes are written on one after another, on notebook paper, with a replay button and pen colours.

## What it is
Every pen movement is its own `<path pathLength="1">`. Giving each a dash pattern of exactly 1 and animating `stroke-dashoffset` from 1 to 0 makes the line appear to be written. A tiny script staggers the delays so the strokes follow each other like real handwriting.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-handwriting-draw` - root (a figure) and tokens
- `__sheet` - ruled paper with a margin line and punched holes
- `__svg` with `__ink` (group of strokes) and `__stroke` (one pen movement; `--under` is the flourish)
- `__bar` - controls, with `__replay` and `__pen`
- Modifier classes `--red` and `--green` are set by the pen select

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | notes and buttons |
| `--ik-paper`, `--ik-line`, `--ik-margin` | paper, rules, margin |
| `--ik-ink`, `--ik-ink-width` | pen colour and thickness |
| `--ik-draw-time` | time per stroke |
| `--ik-text` | caption colour |

Slots: replace the paths with your own (keep `pathLength="1"`, order them as you would write). `data-ik-gap` is how much of the previous stroke must pass before the next begins (0.1 means each stroke starts after a tenth of a stroke-time per step, so they run in quick succession).

## Behaviour
The script numbers the strokes, then starts the animation when the figure first scrolls into view, and again on the button or when the pen changes. Nothing is stored. With reduced motion the finished word is just shown.

## Accessibility
The SVG is labelled with the written word. Controls are a real button and a select with visible focus. Ink on paper is high contrast.

## Remix ideas
- A glowing neon-tube signature on a brick wall, with a flicker-free fade of each stroke.
- Chalk strokes on a green blackboard with a dusty texture and a tiny chalk stub.
- A wax-sealed love letter in copperplate, with the flourish drawn last in gold.
