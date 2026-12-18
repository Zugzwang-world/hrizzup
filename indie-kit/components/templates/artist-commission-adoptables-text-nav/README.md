# Artist commission shop with adoptables grid
A pastel one-column home for an artist who takes commissions and sells adoptable characters.

## What it is
A text menu (commissions, home, adoptables, payment, terms, contact, backgrounds), an announcement with a small price table, a last-updated line framed in glyphs, a makeover notice with a tickable to-do, a grid of CSS-drawn adoptable ducks with reserve buttons, and a 2x3 grid of link-back buttons.

## Seen on
[sakuraducky.neocities.org](https://sakuraducky.neocities.org) - borrows its structure and mood (text nav, announcement, dated stamp, makeover notice, adoptables, button grid). Ours is an original rebuild.

## Anatomy
1. `__header` - title and tagline
2. `__nav` - text link list (`navbar-button-row`)
3. `__announce` - commissions open and prices
4. `__updated` - date stamp (`last-updated-stamp`)
5. `__notice` - makeover notice and to-do (`notice-warning-boxes`)
6. `__adopt` - duck cards (`adoptables-grid`)
7. `__buttons` - 2x3 button grid (`link-back-button-code`)
8. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | column and card colours |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text and accents |
| `--ik-border` | borders |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: nav items, prices, ducks (`--duck` colour per duck), button labels.

## Behaviour
Reserve toggles a hold on a duck and lists held ducks; the choice is remembered in `localStorage` (`ik:artist-commission-adoptables-text-nav:reserved`). No animation beyond a small hover lift, which reduced motion removes.

## Accessibility
Real buttons with `aria-pressed`, a status line, captioned table, visible focus, disabled sold card.

## Remix ideas
- Swap ducks for cats and the palette for autumn browns.
- Dark gothic shop with ravens.
- Add a commission queue table.
