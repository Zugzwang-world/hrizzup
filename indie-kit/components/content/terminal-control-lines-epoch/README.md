# Terminal control lines with epoch
A stack of terse KEY / VALUE control lines you can flip, topped by a big live epoch clock, with three phosphor tints.

## What it is
The top of a fake control console: a few short capital-letter lines such as LINK, SOUND and SCAN, each with a status, and a ten-digit epoch counting seconds since 1970. It sets the mood for a moody site without any story text. Press a line to flip it; the PHOSPHOR line cycles the screen colour.

## Seen on
- [neocities.corru.observer](https://neocities.corru.observer/): a top stack of terse command-like control lines and an epoch value. Ours is an original rebuild of the idea, with our own lines and look.

## Anatomy
- `.ik-terminal-control-lines-epoch` - root; `data-ik-tint` is `amber`, `ice` or `rose`
- `__bar` (`__lamp`, `__title`, `__rev`) - header strip
- `__epoch-label`, `__epoch` - the clock
- `__lines`, `__line` (`__k` key, `__v` value) - control buttons; the tint button has `__line--tint`
- `__ready`, `__cursor` - prompt

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | monospace font |
| `--ik-bg` | screen colour |
| `--ik-fg`, `--ik-dim`, `--ik-hot` | main, off and bright colours |
| `--ik-line-bg` | line background |
| `--ik-border` | frame colour |
| `--ik-size` | line size |

Slots: the title, each line's `data-key`, `data-on`, `data-off` text, and the prompt. Add tints by adding `[data-ik-tint="..."]` blocks and listing them in the script.

## Behaviour
The epoch shows the visitor's real clock in seconds and updates once a second; it pauses while the tab is hidden. Each line toggles between its on and off words. Nothing is stored. Reduced motion stops the lamp and cursor blinking.

## Accessibility
Lines are real buttons with `aria-pressed` and visible text values. The clock is not a live region, so it does not chatter at screen readers. Contrast is above 4.5:1 in every tint.

## Remix ideas
- A submarine sonar panel with a green sweep and depth in place of the epoch.
- A museum kiosk with white text on teal and a visitor ticket number.
- A kitchen timer display with big seven-segment digits and on/off switches.
