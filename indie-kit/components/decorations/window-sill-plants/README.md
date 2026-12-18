# Window sill plants
A row of potted plants on a window sill that you can water.

## What it is
A cottage window with curtains and a sill, a sky outside (day or night) and five hand-drawn potted plants: a cactus, a big-leaf plant, a succulent, a snake plant and a trailing ivy. They sway gently. Click a plant to give it a sip: drops fall, it bounces, and over three sips it gets bigger and greener.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-window-sill-plants` - root, tokens, `data-ik-time` and `data-ik-max`
- `__window` with `__sky` (`__sun`, `__cloud`, `__hills`), `__panes` and `__curtain`
- `__row` and `__slot` - one slot per plant, holding `__plant` (a button) and `__label`
- inside each plant: `__grow` (size and colour by level), `__leaves` (the sway), `__pot` and `__drops`
- `__sill` - the wooden sill; `__bar` with `__status` and `__btn` buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-wall-stripe` | wallpaper |
| `--ik-frame`, `--ik-sill` | window and sill |
| `--ik-sky-top`, `--ik-sky-bottom` | sky (night overrides both) |
| `--ik-leaf`, `--ik-leaf-light` | greens |
| `--ik-pot-terra`, `--ik-pot-blue` | pot colours (also white, mustard, pink) |
| `--ik-curtain`, `--ik-ink` | curtains and text |
| `--ik-sway` | sway time |

Slots: the plant names (`data-ik-name`), messages in `script.js` and `data-ik-max`. Add a plant by copying a `__slot`.

## Behaviour
Each click raises that plant's level by one up to the maximum and sets `--ik-lvl`, which scales and saturates it. "Let them thirst" resets all plants. Day/night swaps the sky. Levels and time are remembered in `localStorage` under `ik:window-sill-plants`. Reduced motion removes swaying, falling drops and the bounce, keeping the size changes.

## Accessibility
Every plant is a button with an accessible name. The status is a polite live region. Decorative art is `aria-hidden`. Focus outlines are visible.

## Remix ideas
- A kitchen shelf of herbs in jam jars with handwritten labels.
- A greenhouse bench at night with fairy lights and glowing mushrooms.
- A pixel-art balcony garden with tiny watering-can sprite.
