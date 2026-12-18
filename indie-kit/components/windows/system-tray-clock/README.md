# System tray with clock
A retro taskbar tray with tiny working icons, a live clock and a pop-up calendar, staged on a teal desktop.

## What it is
The bottom-right corner of an old desktop: a row of tiny icons (kettle, guard dog, modem, volume) and a clock. Hover for tooltips, click the volume for a slider, click the modem or dog to toggle them, click the clock for a calendar with month arrows. A small log window above echoes what you did.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-system-tray-clock` - root, desktop and tokens
- `__desk`, `__note`, `__log` - demo desktop content (swap for your own)
- `__bar` - the taskbar; `__start`, `__task` - start button and task buttons
- `__tray` - the sunken tray; `__icon` - each tiny icon (`data-ik-tip` is its tooltip)
- `__clock`, `__time` - the clock button
- `__pop--vol`, `__pop--cal` - the volume and calendar popups

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-desk` | desktop colour |
| `--ik-face`, `--ik-light`, `--ik-dark` | bevelled surfaces |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-text` | title bars, today marker |
| `--ik-tip-bg` | tooltip background |

Slots: icon glyphs and tooltips, the desktop note, `data-ik-24h="true"` for a 24 hour clock, `data-ik-seconds="true"` to show seconds.

## Behaviour
The script reads the visitor's local time, updates it on a timer (paused while the tab is hidden), builds the calendar grid with the DOM, and toggles popups. Clicking outside or pressing Escape closes them. Nothing is stored. Reduced motion removes the tooltip fade and slows the timer so seconds are not animated.

## Accessibility
Every icon is a button with an `aria-label` that updates with its state; popups report `aria-expanded`; Escape returns focus to the button; focus rings are visible.

## Remix ideas
- A dark glass taskbar with rounded tray icons and a weather glyph.
- A tiny pixel pet in the tray that wakes at midnight.
- A vertical tray on a handheld-console style side dock.
