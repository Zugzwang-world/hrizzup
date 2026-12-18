# Pastel cam window
A cam.exe window showing a drawn ghost in a moonlit room, with REC light, live clock, status line, wave button and a synthesized hello.

## What it is
A pretend webcam for a personal site: a little pastel desktop window named `cam.exe` with a dark bedroom scene inside, a blinking REC light, a live clock in the corner and a grainy scanline overlay. Visitors can wave at the ghost (it waves back and the status line changes) or press "say hi" for a tiny two-note chirp at the volume they pick.

## Seen on
- [uraincandy.neocities.org](https://uraincandy.neocities.org): a box titled like a program file framing a small webcam toy with a volume setting. Our scene, ghost and words are our own.

## Anatomy
- `.ik-pastel-cam-window` - root, holds the tokens; `--night` swaps them for dark colours
- `__win`, `__bar`, `__bar-title`, `__bar-btns`, `__body` - the window chrome
- `__cam-screen` - the screen; `__cam-scene` is the inline SVG room (`__cam-ghost`, `__cam-halo`, `__cam-arm`, `__cam-window`, `__cam-moon` ...)
- `__cam-rec`, `__cam-time`, `__cam-label` - overlays on the screen
- `__cam-status` - the status line
- `__cam-controls` - `__btn` buttons and the `__cam-vol` slider

## Customise
| Token | Controls |
|---|---|
| `--ik-panel` | window face |
| `--ik-ink` | main text |
| `--ik-muted` | status line |
| `--ik-pink` | title bar, REC light, cheeks and stars |
| `--ik-lilac` | title bar fade, ghost and cam label |
| `--ik-sky` | halo, moon, clock and buttons |
| `--ik-border` | outlines, hard shadow and the dark room |
| `--ik-bar-ink` | text on pink and sky |
| `--ik-font-ui` | title bar, buttons and labels |
| `--ik-font-text` | body text and clock |
| `--ik-radius` | window corner rounding |
| `--ik-speed` | button press speed |

Slots: the window title, the scene's description, the cam label, the first status line (more statuses live in `script.js`), the button labels, the slider's starting value and `data-ik-theme="night"` for the dark colours.

## Behaviour
The clock ticks every second and pauses while the tab is hidden. "wave at pip" plays the wave and cycles the status line. "say hi" builds a short WebAudio chirp at the slider's volume, only after a click. The theme choice is read from `localStorage` (`ik:pastel-cam-window:theme`) if a page has stored one, otherwise from `data-ik-theme`. With reduced motion the float, blink and wave animations stop (the arm simply lifts) and the clock shows hours and minutes only.

## Accessibility
The scene has a text description, the status line is a polite live region, and every control is a real button or a labelled slider with a dashed focus ring. Overlay text sits on solid dark plates for contrast. The REC dot only dims, once every two seconds.

## Remix ideas
- A rainy-window version with a sleepy cat instead of the ghost and grey-blue tokens.
- A green night-vision "security cam" look with a monospace timestamp and no pastel at all.
- A tiny sidebar version at half size with only the REC light and clock.
