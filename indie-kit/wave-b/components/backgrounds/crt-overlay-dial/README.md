# CRT overlay with a dial
A homemade CRT layer of scanlines, RGB mask, vignette and a slow roll band over any box, with a power switch and a strength dial that it remembers.

## What it is
A little monitor that wraps any content in a fake CRT: fine dark scanlines, a faint red-green-blue mask, darkened corners, a soft phosphor glow and a pale band that rolls down the glass every few seconds. Below the glass sit a CRT power switch and a strength dial, so visitors whose eyes don't love scanlines can turn them down or off.

## Seen on
- [rottenware.neocities.org](https://rottenware.neocities.org): the whole home page sits under a credited CRT filter; this is our own CSS take on that idea, with a switch and dial added.

## Anatomy
- `.ik-crt-overlay-dial`: the monitor bezel and token holder; `--off` hides the overlay.
- `__screen`: the glass; its `::after` is the overlay (scanlines, RGB mask, vignette).
- `__content`, `__heading`, `__aside`: whatever you put on the screen.
- `__roll`: the slow rolling light band.
- `__controls`, `__power`, `__dial`, `__value`: the switch, the labelled range and its output.

## Customise
| Token | What it sets |
|---|---|
| `--ik-bezel` | monitor bezel colour |
| `--ik-screen` | screen background and button text |
| `--ik-ink` | screen text colour |
| `--ik-accent` | heading, button and dial colour |
| `--ik-line-gap` | distance between scanlines |
| `--ik-strength` | overlay opacity from 0 to 1 (the dial sets it) |
| `--ik-vignette` | darkness at the screen edges |
| `--ik-glow` | phosphor glow around text |
| `--ik-font` | font stack |
| `--ik-roll-speed` | time for the roll band to pass |
| `--ik-label` | control label colour on the bezel |

Slots: the heading, the screen text, the aside note and the starting strength (`data-ik-strength="55"` on the root).

## Behaviour
The script wires the switch and the dial: the switch adds `--off` and disables the dial; the dial writes `--ik-strength` on the root. Both are saved as one JSON value in `localStorage` under `ik:crt-overlay-dial`, inside try/catch. The roll band is CSS only; reduced motion removes it. Nothing flashes.

## Accessibility
The overlay has `pointer-events: none`, so text stays selectable and links stay clickable. The switch is a real button with `aria-pressed`, the dial a labelled range with an `output` showing the value, and both show an amber focus ring. Screen text keeps well over 4.5:1 contrast even at full strength.

## Remix ideas
- "Make it an amber monochrome terminal: orange text, thicker lines and no RGB mask."
- "Stretch it over a whole page section as a toggleable 'old TV' mode with a channel number in the corner."
- "Turn it into a handheld game screen: four-shade green, a dot-matrix grid instead of lines and a tiny power LED."
