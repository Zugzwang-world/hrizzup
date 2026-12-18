# Glyph rain (canvas)
Columns of falling green glyphs with bright heads and fading tails on a canvas, behind a dial-up bulletin-board login card.

## What it is
The terminal "digital rain" background. One drop per column steps down the canvas, printing a random glyph (katakana-style letters, digits, symbols) each step. Every frame the whole canvas is covered with a faint layer of the background colour, so older glyphs fade into a tail. A sample login card sits on top.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [neonaut.neocities.org](https://neonaut.neocities.org/) - Matrix-style background credited in footer.

## Anatomy
- `.ik-matrix-rain-canvas` - root, tokens and `data-ik-*` settings
- `__canvas` - the rain (`aria-hidden`)
- `__card` - sample card with `__bar`, `__body`, `__prompt`, `__cursor`, `__menu`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | background and fade colour |
| `--ik-rain`, `--ik-rain-head` | tail and head glyph colours |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-edge`, `--ik-card-glow`, `--ik-link`, `--ik-font` | the card |

Slots: card text; `data-ik-size` (glyph size) and `data-ik-fps` (how fast the rain steps). Keep `--ik-bg` a dark solid colour so fading works.

## Behaviour
The script reads the token colours, sizes the canvas to the root, pre-rolls the rain so the first view is already full, and steps it at a fixed rate. It pauses when the tab is hidden. With reduced motion only the pre-rolled picture is shown. Nothing is stored.

## Accessibility
Canvas is decorative and hidden from assistive tech. The card is bright green on near-black (about 12:1). The cursor blink is once a second and stops with reduced motion.

## Remix ideas
- Amber monochrome monitor: orange glyphs, a curved scanline overlay.
- Snowfall of hearts and sparkles in pastel pinks, slow and gentle.
- Binary rain: only 0 and 1, in the site's accent colour, behind a footer.
