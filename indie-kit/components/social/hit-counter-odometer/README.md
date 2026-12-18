# Hit counter (odometer)
Rolling-digit visitor counter in a bevelled frame, with a label and a since-date.

## What it is
The classic footer brag: a little mechanical counter that rolls up to your visitor number when the page loads. The units drum is a different colour, like a car odometer.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hit-counter-odometer` - root, holds the tokens and the `data-ik-*` settings
- `__label` - the line above the counter
- `__number` - wraps the spoken number (`__sr`) and the visual reel (`__reel`)
- `__digit` and `__strip` - one drum per digit, built by the script, each a strip of 0 to 9
- `__since` - the line below

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the label and digits |
| `--ik-label-color` | label and since-date text colour |
| `--ik-frame-light`, `--ik-frame-mid`, `--ik-frame-dark` | the bevelled frame |
| `--ik-digit-bg`, `--ik-digit-color` | drum and digit colours |
| `--ik-digit-last-bg`, `--ik-digit-last-color` | the units drum |
| `--ik-digit-size` | digit size |
| `--ik-roll-time` | how long the roll takes |

Slots: the label text, the since line, `data-ik-start` (number to start from) and `data-ik-digits` (how many drums).

## Behaviour
The script reads the start number, adds one for this visit, remembers the total in `localStorage` under `ik:hit-counter-odometer`, builds the drums and rolls them into place. A real site would ask a server for the number instead; swap the `try` block for that call. With reduced motion the digits simply appear.

## Accessibility
The number is announced once as plain text; the drums are `aria-hidden`. No flashing. Text sits at high contrast on the dark backdrop.

## Remix ideas
- Pastel candy drums with a heart after the number for a kawaii footer.
- Green-on-black seven-segment look by swapping the font and colours.
- A tiny 4-digit version tucked into a sidebar box next to the webring.
