# Guess the number
A handheld number-guessing gadget with a green LCD and a hot-and-cold thermometer.

## What it is
The gadget picks a secret number. Each guess earns a "higher" or "lower", a temperature word, a rising or falling mercury column, and a narrowing bar showing which numbers are still possible. Eight tries by default; the best result is remembered.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-guess-the-number` - root, tokens, `data-ik-max`, `data-ik-tries`
- `__device`: `__brand`, `__lcd` (`__msg`, `__track` / `__window`, `__range`, `__history`), `__form` (`__input`, `__go`), `__foot`
- `__thermo`: `__tube` and `__mercury`

## Customise
| Token | Controls |
|---|---|
| `--ik-case`, `--ik-case-light`, `--ik-case-dark` | the plastic case |
| `--ik-lcd`, `--ik-lcd-ink` | the screen |
| `--ik-key` | button colour |
| `--ik-hot`, `--ik-cold` | thermometer colours |
| `--ik-font` | device font |

Slots: brand text, `data-ik-max` (top of the range), `data-ik-tries`.

## Behaviour
Submitting a guess checks it against the secret, appends it to the history, narrows the known range and moves the thermometer. A win or the last miss locks the field until "New number". The fewest tries is stored in `localStorage` as `ik:guess-the-number`; "Clear record" removes it. Reduced motion removes the mercury's springy rise.

## Accessibility
Native number input with a visible label, a submit button that works with Enter, polite status text for each result and a labelled history list. The LCD text is dark on light green at high contrast.

## Remix ideas
- A wizard's crystal ball where the number is a rune and the hint glows.
- A dark terminal version with amber text and a blinking prompt.
- A safe-cracker dial with brass numerals and a ticking lock.
