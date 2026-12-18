# ASCII banner with system panel
A text-drawn site banner sitting beside a live system-info panel (uptime, clock, screen size) in an amber terminal window.

## What it is
The header of a personal site dressed as a terminal session: a hand-set ASCII banner on the left and a "sysinfo" box on the right listing an invented operating system, uptime since the site began, the visitor's local time and window size, plus a row of colour swatches and a message of the day.

## Seen on
- [eldritchdata.neocities.org](https://eldritchdata.neocities.org/): an ASCII banner at the top of the page next to a system-information panel. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-banner-with-sysinfo-panel` - root and window; `data-ik-since` sets the launch date
- `__bar`, `__dot`, `__bartitle` - the title bar
- `__screen`, `__prompt`, `__caret`, `__motd` - the terminal body
- `__row` - lays banner and panel side by side, wrapping on narrow screens
- `__art` - the `<pre>` that holds the ASCII banner
- `__info` - the panel (`dl` rows); rows with `data-ik-uptime`, `data-ik-time`, `data-ik-screen` are filled by the script
- `__swatches` - colour chips

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | the monospace font |
| `--ik-bg`, `--ik-fg` | terminal background and text |
| `--ik-dim`, `--ik-key` | prompts, borders, and info labels |
| `--ik-chrome`, `--ik-border` | title bar and window edge |
| `--ik-art-size` | banner size |
| `--ik-caret-speed` | caret blink period |

Slots: the text in `__art` (keep it inside the `<pre>`; escape `<` and `&`), the info rows, and `data-ik-since`.

## Behaviour
The script fills uptime (days, hours, minutes, seconds since `data-ik-since`), local time and window size once a second, and stops when the tab is hidden. With reduced motion it drops the seconds, updates every 15 seconds and the caret does not blink. Nothing is stored.

## Accessibility
The banner has an `aria-label` and the panel is plain text in a description list. Amber on near-black passes 4.5:1. Nothing flashes faster than once per second.

## Remix ideas
- Green phosphor on black with a rounded CRT glow.
- A paper "receipt printer" version in black ink on white thermal paper.
- A pastel pixel-OS version with a cute mascot drawn in ASCII beside the info.
