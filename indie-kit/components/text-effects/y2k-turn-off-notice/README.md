# Y2K turn-off notice
A joke warning to switch your computer off before midnight on 12/31/99, with a looping countdown and a working power-off button.
## What it is
A bevelled grey notice window with a red title bar. One big serif sentence tells visitors to turn their computer off before the millennium bug strikes, a green LED clock counts down on a demo loop, and "Turn it off now" really shrinks the window to a CRT dot and black.
## Seen on
Observed on [jamesland.org](https://jamesland.org/): a one-line joke asking visitors to power down before midnight on 12/31/99. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-y2k-turn-off-notice` - root window, holds tokens and `data-ik-seconds`
- `__title` and `__x` - the title bar and its fake close box
- `__kicker`, `__line`, `__date`, `__small` - the announcement text
- `__clock`, `__digits` - the countdown screen
- `__status` - a rotating joke line (polite live region)
- `__buttons` and `__btn` - power off, and "I'll risk it" to restart the countdown
- `__crt` - the black overlay used for the shutdown
- `--late` / `--off` / `--on` - state modifiers set by the script
## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | clock font and window font |
| `--ik-face`, `--ik-light`, `--ik-dark` | window colour and bevel |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-ink`, `--ik-warn` | text and warning colours |
| `--ik-screen`, `--ik-glow` | clock screen and digits |
| `--ik-warp-time` | power-off animation length (0.3s to 1.5s) |

Slots: the sentence and date, the small print, the joke list in script.js, and `data-ik-seconds` (5 to 3600).
## Behaviour
The countdown runs on a loop from `data-ik-seconds`; at zero it waits a moment and restarts. The jokes rotate every twelve seconds. The power-off button runs a CRT shrink animation to black and toggles back. The clock pauses while the tab is hidden. Nothing is stored. Reduced motion skips the shrink and shows black at once.
## Accessibility
Real buttons with visible focus, a labelled aside, status text in a polite live region, and no flashing. The countdown is not announced each second. Text is high contrast.
## Remix ideas
- A pastel diary look: "please log off before the cake is cut", counting down to a birthday.
- A monochrome terminal version that "kernel panics" instead of switching off.
- A space-station panel announcing the last transmission before a comet passes.
