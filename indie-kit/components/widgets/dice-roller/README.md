# Dice roller
A felt dice tray with one to six bone-white dice drawn with real pips, a tumbling roll, a running total and a short history.

## What it is
Pick how many dice, press ROLL, watch them tumble, read the total. Every face is a 3 by 3 grid of pips, so no images are needed.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-dice-roller` - root tray frame, tokens, `data-ik-*` config
- `__title` - heading
- `__tray` - the felt; `__die` (with `--rolling`) and `__pip` are built by the script
- `__total` - status line with the sum
- `__controls`, `__step`, `__count`, `__roll` - dice count and roll buttons
- `__log` - last six rolls; `__quip` - fine print

## Customise
| Token | Controls |
|---|---|
| `--ik-wood`, `--ik-wood-hi` | frame |
| `--ik-felt` | felt |
| `--ik-die`, `--ik-die-edge`, `--ik-pip` | dice |
| `--ik-text`, `--ik-button` | text and buttons |
| `--ik-font` | font |
| `--ik-die-size`, `--ik-roll-time` | size and tumble speed |

Slots: title, `data-ik-dice` (start count), `data-ik-max` (up to 10), quip.

## Behaviour
Each roll uses `Math.random()` per die. Dice tumble with a staggered CSS animation, and their faces change once, partway through (not a flicker). The chosen count is stored in `localStorage` under `ik:dice-roller:count`. With reduced motion there is no tumble.

## Accessibility
Total announced via a polite `role="status"`; count buttons labelled and disabled at limits. Face changes happen once per roll, far under 3 per second.

## Remix ideas
- Pixel-art d6 on a dungeon-grey table with a dice-jail for crits.
- Pastel kawaii dice with little faces instead of pips.
- Casino-style craps felt with a chip-count tally.
