# Etch sketch
A red-framed sketch toy: two knobs move one pen, a shake erases everything.

## What it is
Like the classic drawing toy, the left knob moves the pen across and the right knob moves it up and down, leaving one continuous line. Drag round a knob to turn it. The demo starts with a doodle someone left behind.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-etch-sketch` - root frame and tokens
- `__brand` - the printed name
- `__window` with `__canvas` (the drawing) and `__stylus` (the pen ring)
- `__controls`: two `__knob` elements (`--x`, `--y`), `__middle` with `__hint` and `__shake`

## Customise
| Token | Controls |
|---|---|
| `--ik-frame`, `--ik-frame-light`, `--ik-frame-dark` | the bevelled plastic frame |
| `--ik-screen` | drawing surface colour |
| `--ik-line` | colour of the drawn line |
| `--ik-knob`, `--ik-knob-edge` | knob face and ridges |
| `--ik-brand` | title and button yellow |
| `--ik-font` | text font |
| `--ik-turn-rate` | pen distance per knob rotation (a number, default 1) |

Slots: brand name, hint text, and the starter doodle in `preset()`.

## Behaviour
Dragging a knob rotates it and moves the pen one pixel per step along its axis. Arrow keys work on a focused knob (left knob: left and right; right knob: up and down) and on the focused screen (both axes). Shake plays a short wobble and then clears; with reduced motion it clears at once. Nothing is stored.

## Accessibility
Knobs are `role="slider"` with live `aria-valuenow`, labelled, and fully keyboard operable. Contrast of the hint text on the red frame is high. The wobble is brief and softened away under reduced motion.

## Remix ideas
- A blueprint-blue version with white line and brass knobs.
- A pastel kawaii frame with heart-shaped knobs and glitter line colour.
- A space-age console where the line glows green like an oscilloscope.
