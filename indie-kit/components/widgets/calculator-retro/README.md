# Retro pocket calculator
A working four-function pocket calculator with memory keys, a green LCD and a solar strip.

## What it is
A chunky 1980s-style calculator in a beige case. It adds, subtracts, multiplies and divides, chains operations the way cheap calculators do, handles percent and sign change, and has memory keys. It also listens to your keyboard.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-calculator-retro` - root, holds the tokens and `data-ik-digits`
- `__head` - `__brand` and the decorative `__solar` cells
- `__screen` - the LCD, with `__flag` (M for memory, the pending operator, ERR) and `__out`
- `__pad` - grid of `__key` buttons, with modifiers `--op`, `--eq`, `--clr`, `--mem`, `--fn`
- `__foot` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-case`, `--ik-case-dark`, `--ik-case-light` | plastic shell |
| `--ik-lcd`, `--ik-lcd-ink` | display background and digits |
| `--ik-key`, `--ik-key-text` | plain key and its lettering |
| `--ik-op`, `--ik-eq`, `--ik-clr` | operator, equals and clear keys |
| `--ik-font`, `--ik-lcd-font` | font stacks |

Slots: brand text, footer line, `data-ik-digits` (display width, 4 or more).

## Behaviour
Keys are chained left to right (2 + 3 x 4 gives 20, like the real thing). Division by zero or overflow shows `E` until AC. Results are rounded to 12 significant digits so 0.1 + 0.2 reads 0.3. Keyboard: digits, `. + - * /`, Enter or `=`, Backspace, Escape or `c` for AC, `%`. Keys only react when the calculator has focus or the pointer is over it. Nothing is stored. The key press dip is removed with reduced motion.

## Accessibility
All keys are real buttons with visible focus. The display is an `output` that announces results politely. Colours are not the only cue: every key has a text label.

## Remix ideas
- A glowing red seven-segment desktop calculator.
- A kawaii pastel calculator with bunny-ear keys.
- A spreadsheet-office grey calculator with a paper tape that prints each step.
