# Spinning mascot 404 link
A slowly turning two-faced moon mascot on a vaporwave page links to a deliberately missing page with a joke 404.
## What it is
A decoy link in the shape of a mascot. It turns in 3D with a happy face on one side and a cheeky one on the other. Clicking it takes the visitor, in place, to a pretend not-found page.
## Seen on
- [kopawz.neocities.org](https://kopawz.neocities.org/): a rotating character graphic links to a not-found page. Ours is an original rebuild of the idea, with its own mascot and an in-page 404.
## Anatomy
- `.ik-spinning-mascot-404-link` - root, `data-ik-view` is `home` or `missing`
- `__home`: `__eyebrow`, `__title`, `__text`, `__nav`, `__mascot` link (`__coin` with two `__face` SVGs), `__mall` (inline SVG shopfronts, palms and stars behind the mascot), `__hint` (a dashed name card), `__floor`
- `__missing`: `__code`, `__missing-title`, `__missing-text`, `__server`, `__back`
## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | sky and floor |
| `--ik-text` | text |
| `--ik-accent`, `--ik-hot`, `--ik-sun` | cyan, pink and yellow accents |
| `--ik-border` | frame |
| `--ik-font`, `--ik-display` | fonts |
| `--ik-spin-time` | one turn (2s to 12s) |

Slots: all the text, the nav, the two SVG faces.
## Behaviour
Clicking the mascot swaps to the 404 view; the back link or Escape returns. Hover speeds the spin. Nothing is stored. Reduced motion freezes the coin.
## Accessibility
Link and back link have visible focus; focus moves with the view; contrast is high in both views.
## Remix ideas
- A gothic bat that turns around to a "page eaten by bats" error.
- A pixel potato that spins into a cooking-timer 404.
- A cottagecore snail that links to a "gone foraging" page.
