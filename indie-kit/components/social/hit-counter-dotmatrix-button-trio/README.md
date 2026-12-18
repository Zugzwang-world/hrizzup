# Hit counter: dot-matrix button trio
Three bevelled pixel badges with glowing dot-matrix LED digits for total hits, today and your own visits.
## What it is
A row of chunky counter buttons, each with a tiny LED screen whose digits are drawn dot by dot on a 5 by 7 grid: total hits, a "today" figure and a personal count of how often you have visited.
## Seen on
- [petrapixel.neocities.org](https://petrapixel.neocities.org/): visitor counters shown as small image buttons. Ours is an original rebuild of the idea, with our own dot font and art.
## Anatomy
- `.ik-hit-counter-dotmatrix-button-trio`: the card (root, `data-ik-start`)
- `__caption`, `__row`
- `__badge` (`--mint`, `--plum`) with `__tag` and `__screen` (`data-ik-key` = hits, today or you; `data-ik-digits`)
- `__digit` and `__dot` (`__dot--on`), built by the script
- `__note`, `__controls`, `__btn` (`data-ik-act` = visit or reset)
## Customise
| Token | What it sets |
|---|---|
| `--ik-face` | first badge and button face |
| `--ik-face-mint` | second badge face |
| `--ik-face-plum` | third badge face |
| `--ik-edge-light` | bevel highlight |
| `--ik-edge-dark` | bevel shadow and borders |
| `--ik-screen` | LED screen background |
| `--ik-led-on` | lit dot colour |
| `--ik-led-off` | unlit dot colour |
| `--ik-text` | text colour |
| `--ik-font` | font |
| `--ik-dot` | size of one LED dot |
| `--ik-glow` | how fast dots light |

Slots: caption, badge labels, starting count, digits per screen, note lines.
## Behaviour
On load the script adds one to your own visit count (stored in `localStorage` as `ik:hit-counter-dotmatrix-button-trio:you`) and draws all three screens. "Today" is a made-up figure from the date plus your visits; hits is the start number plus your visits. There is no server: swap in your host's real count by setting `data-ik-start`. The buttons add a pretend visit or reset yours. Reduced motion removes the dot fade.
## Accessibility
Each screen has `role="img"` and an `aria-label` with the plain number; the dots are not read. The note line is `aria-live="polite"`. Buttons are real `<button>` elements with a dashed focus ring.
## Remix ideas
- Green phosphor dots on black bezels for a terminal-style site.
- A single long marquee screen in amber that scrolls "visitors: 040218".
- Candy-heart badges where each lit dot is a tiny heart.
