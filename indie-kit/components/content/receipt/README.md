# Printed receipt
A thermal-paper till receipt with a zigzag tear edge and a live order: press menu items and the lines print.

## What it is
A receipt as content: use it for a shop page, a "what I bought this month" list, a commission summary or a fake-till joke. The totals are real arithmetic.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-receipt` - root with tokens, `data-ik-start`, `data-ik-tax`
- `__menu`: `__menu-title`, `__hint`, `__menu-list` of `__item` buttons, `__reset`
- `__paper-wrap` / `__paper` - the receipt, with `__shop`, `__small`, `__dash`
- `__lines` - the order list (rows are `__line`), then `__row` rows for `__sub`, `__tax`, `__total`
- `__barcode` (SVG) and `__code`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | receipt font stack |
| `--ik-paper`, `--ik-ink`, `--ik-faded` | paper, print and faded print |
| `--ik-menu-bg`, `--ik-menu-ink` | menu panel colours |
| `--ik-accent` | void button |
| `--ik-feed-time` | print speed of a new line |

Slots: shop details, menu items (`data-name`, `data-price`), the starting order as comma-separated menu indexes and the tax rate.

## Behaviour
Each press adds an item or bumps its quantity; the newest line "prints" in with a stepped reveal. Subtotal, tax and total are recomputed in cents-safe rounding. "Void" empties the order. Nothing is stored. Reduced motion removes the print animation.

## Accessibility
All controls are native buttons with visible focus. The order is a polite live region so additions are announced. Receipt text is near-black on off-white.

## Remix ideas
- A pink-ink kawaii boutique receipt with heart bullets.
- A dot-matrix green-bar fanfold invoice.
- A fantasy tavern bill written on parchment with coin prices.
