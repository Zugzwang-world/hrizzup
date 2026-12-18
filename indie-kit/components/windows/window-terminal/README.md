# Window (terminal)
A dark terminal window with a glowing prompt and a tiny working shell.

## What it is
An amber-phosphor terminal in a flat window with three coloured dots. It answers a handful of commands (`help`, `ls`, `cat`, `echo`, `date`, `whoami`, `fortune`, `theme`, `clear`), remembers your history with the arrow keys and completes command names with Tab. Good for an "about me", a links page or a joke 404.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-window-terminal` - root, tokens, `data-ik-user`, `data-ik-host`
- `__frame`, `__titlebar`, `__dots`, `__title` - the window chrome
- `__screen` - the scrolling phosphor area with scanlines
- `__out` and `__line` - printed output (`--cmd`, `--dim` variants)
- `__line--art` - the little ASCII moth banner printed at boot
- `__form`, `__prompt`, `__input` - the live command line
- `__keys`, `__key` (`data-ik-cmd`) - a row of quick-command buttons under the screen, for touch and mouse visitors

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | monospace font |
| `--ik-bg` | screen colour |
| `--ik-fg`, `--ik-dim`, `--ik-accent` | text, dim text and prompt colours |
| `--ik-glow` | phosphor text glow |
| `--ik-chrome`, `--ik-chrome-text` | window frame and title text |
| `--ik-dot-a`, `--ik-dot-b`, `--ik-dot-c` | the three title dots |
| `--ik-width` | window width |
| `--ik-screen-height` | height of the scrolling screen |

Slots: user and host (`data-ik-user`, `data-ik-host`), the `FILES` and `FORTUNES` lists at the top of `script.js`, the boot banner and lines (it runs `cat readme.txt` and `ls` on load so the screen is never empty), and the quick-command buttons (any command string in `data-ik-cmd`).

## Behaviour
Enter runs a command; Up and Down walk the history; Tab completes a command; Ctrl+L clears. Clicking the screen focuses the input. Each quick-command button runs its command as if typed and adds it to the history. `theme` swaps amber for green. Nothing is stored. Reduced motion removes the switch-on animation.

## Accessibility
The output is a polite `role="log"`; the prompt is the input's visible label; focus shows as a bright outline around the window; text is high contrast on near-black.

## Remix ideas
- A paper-white "teletype" version with ink-blue text and a ruled background.
- Make `ls` list your actual pages and `cat` jump to them.
- A boot sequence that prints a mock disk check before the prompt.
