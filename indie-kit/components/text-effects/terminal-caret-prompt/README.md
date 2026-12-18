# Terminal caret prompt
An amber CRT prompt line with a blinking block caret that follows your typing, plus a few playful commands.

## What it is
A fake terminal on an old monitor. Behind the scenes a real, invisible `<input>` takes the typing; the visible line is redrawn from it as three pieces (text before the caret, the character under it, text after), so the block caret can sit anywhere and invert the letter beneath, just like a real terminal.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-terminal-caret-prompt` - root, tokens and `data-ik-prompt`
- `__bezel`, `__screen` - monitor casing and glass
- `__log` with `__out` and `__echo` lines - the scrolling output
- `__form`, `__prompt`, `__line` (`__before`, `__caret`, `__after`) - the visible prompt line
- `__input` - the real input, transparent, covering the form
- `__label` (visually hidden), `__tip`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | font and size |
| `--ik-screen`, `--ik-text`, `--ik-dim` | glass and text colours |
| `--ik-caret` | block caret |
| `--ik-bezel`, `--ik-bezel-dark` | casing |
| `--ik-glow` | phosphor glow |
| `--ik-blink` | blink period |

Slots: the prompt string, the welcome lines, and the `switch` of commands in `script.js`. Green phosphor is `--ik-text` and `--ik-caret` set to `#5cff7a`.

## Behaviour
Typing, arrow keys, selection and paste all go to the hidden input; the script redraws the line on every change. Enter prints the command and its reply; the up and down arrows walk the history. Clicking anywhere on the screen focuses the input. Nothing is stored. The caret blinks while focused and shows as a hollow box when not. With reduced motion it stays solid.

## Accessibility
The input has a (visually hidden) label and is a native control, so mobile keyboards, IME and screen readers work. The visible mirror line is `aria-hidden`; replies go to a polite live log. The blink is about once a second, under the 3-per-second limit.

## Remix ideas
- Green-on-black hacker terminal with a flickering scanline sweep.
- A pastel "bedroom computer" with a heart-shaped caret and chat replies from a pet.
- A text-adventure parser that answers go north, look and take lamp.
