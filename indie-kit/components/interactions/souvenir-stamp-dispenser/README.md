# Souvenir stamp dispenser
A chunky click-me button that prints a postcard-style souvenir with a rainbow star, collected into a tin you can empty.
## What it is
Every click gives the visitor a small keepsake: a card with a twirling rainbow star, an invented name and a serial number. Keepsakes pile up in a collection that survives a reload.
## Seen on
- [cloverbell.neocities.org](https://cloverbell.neocities.org/): a click-me widget gives out a souvenir with a rainbow star. Ours is an original rebuild of the idea, with its own machine, cards and star.
## Anatomy
- `.ik-souvenir-stamp-dispenser` - root and tokens
- `__machine`, `__sign`, `__hint`, `__button`, `__slot` - the dispenser
- `__tray`, `__title`, `__count` - the collection header
- `__notice`, `__ticket`, `__notice-title`, `__notice-list` - the invented gift shop notice with an admission stub, pinned under the tin
- `__cards` and `__card` - printed souvenirs (`__card-name`, `__card-no`, `--fresh` for the newest)
- `__empty`, `__reset` - empty message and the empty-the-tin button
- `__defs` - hidden SVG star and rainbow gradient
## Customise
| Token | Controls |
|---|---|
| `--ik-body`, `--ik-body-dark` | machine colours |
| `--ik-button`, `--ik-button-dark` | the big button |
| `--ik-paper`, `--ik-ink` | card paper and ink |
| `--ik-postmark` | serial number and count badge |
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-print-time` | print animation (0.3s to 1.5s) |

Slots: the sign and hint text, the `NAMES` list in `script.js`, and `data-ik-max` (how many cards the tin holds).
## Behaviour
Each click adds a card with a random name and slight tilt, numbered upward. The collection is kept in `localStorage` under `ik:souvenir-stamp-dispenser`; the oldest card falls out past the maximum. "Empty the tin" clears it. Reduced motion shows cards without the print or twirl.
## Accessibility
The button and reset are native buttons with visible focus. The list is a polite live region, and the star is decorative.
## Remix ideas
- A gumball machine in pastel candy colours that drops capsules.
- A museum gift shop kiosk that prints ticket stubs.
- A pixel arcade prize counter that issues tickets in a jar.
