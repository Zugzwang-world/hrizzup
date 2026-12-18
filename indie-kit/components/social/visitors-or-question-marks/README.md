# Visitors or question marks
A tiny stats box that degrades to placeholders.

## What it is
Two lines: "hosted around ??? visitors" and "last update: ??/??/????". The HTML ships with the question marks, and the script replaces them with real numbers. If the script is missing, blocked or given bad data, the question marks stay, which is the whole charm. The demo shows both outcomes side by side.

## Seen on
- [freckleskies.neocities.org](https://freckleskies.neocities.org/home) - a visitors line and last-update field that show placeholder marks when their scripts fail. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-visitors-or-question-marks` - root (`data-ik-visitors`, `data-ik-updated`, `data-ik-fail`)
- `__line` - the two sentences
- `__count`, `__date` - the values that start as placeholders
- `__status` - small message line (also a live region)
- `__toggle` - demo button to force a failure

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | type |
| `--ik-bg`, `--ik-border` | box |
| `--ik-ink`, `--ik-number`, `--ik-glow` | text, values and glow |
| `--ik-warn` | failure message |

Slots: the two data attributes, the wording, and the rounding (the script rounds to the nearest ten to keep the "around").

## Behaviour
After a short pause the script counts up to the rounded total and writes the date. On bad data it puts the placeholders back. The toggle button exists only to demonstrate the fallback; delete it in real use. Nothing is stored. Reduced motion fills the values instantly.

## Accessibility
The fallback text is ordinary text, so screen readers still read something sensible. The status line announces loading, success or failure. Light text on dark violet, at high contrast.

## Remix ideas
- An odometer style where unknown digits show as blank drums.
- A terminal box printing "connecting... timed out".
- A cheerful sticker that reads "ask me later" when numbers are missing.
