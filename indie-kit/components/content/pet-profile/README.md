# Pet profile
Glossy pet profile card with a drawn cat portrait, facts list, mood meters and feed, pet, play and nap buttons.

## What it is
The "meet my cat" page every personal site eventually gets: a framed photo (here an inline SVG illustration), a stats list of favourites and enemies, and a few buttons so visitors can look after the pet.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pet-profile` - root and tokens
- `__bar`, `__name`, `__badge` - the title bar
- `__photo`, `__frame`, `__art`, `__bubble` - portrait with speech bubble
- `__facts` - definition list of details
- `__stats` and `__meter` - three meters (`data-stat` tummy, joy, zoom)
- `__actions` - buttons with `data-act` feed, pet, play, nap

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | fonts |
| `--ik-card`, `--ik-ink`, `--ik-border` | card, text, outline |
| `--ik-bar-from`, `--ik-bar-to` | title bar gradient and accents |
| `--ik-sky` | portrait backdrop |
| `--ik-meter`, `--ik-button` | meters and buttons |

Slots: name, badge, facts, caption, and the speech lines inside `script.js`.

## Behaviour
Each button adjusts the three meters and shows a line in the bubble; hungry or unhappy pets frown, a sleepy pet closes its eyes. Meter values persist in `localStorage` under `ik:pet-profile`. Reduced motion removes the bounce.

## Accessibility
Native buttons and meters, an `aria-label` on the portrait and a polite status for the bubble.

## Remix ideas
- A pixel-art hamster with a sprite sheet instead of SVG and an 8-bit stats panel.
- A cottagecore garden-pet card with pressed-flower border for a tortoise.
- A spooky "familiar" profile for a black cat, with a tiny moon phase meter.
