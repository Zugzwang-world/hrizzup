# Lace and butterfly artist portal
A lilac, lacy creator portal home page with grouped nav boxes, project banners, adoptables and a link-back box.

## What it is
A starter home page for an artist who also makes web things: a scalloped lace banner with drifting moths, a left column of nested link boxes, three animated project banners, a welcome note, an adoptables grid, a construction notice, copyable link-back code and a tip jar. One drawn moth (an SVG symbol with two colour tokens) is reused for the header, banners, divider and adopts.

## Seen on
[dreamy.neocities.org](https://dreamy.neocities.org): borrows the structure and mood of a creator portal (header banner, nested nav, project banner row, link-back box, one coordinated art family). All text and art here are invented.

## Anatomy
1. `__header` - banner and title (decoration: lace edge, `divider-lace-ribbon`)
2. `__nav` with `__navbox` groups - `sidebar-link-boxes`
3. `__projects` with three `__banner`s - `buttons-88x31-set`
4. `__welcome` - intro note
5. `__divider` - `divider-lace-ribbon`
6. `__adopts` with `__card`s - `adoptables-grid`
7. `__notice` - `notice-warning-boxes`
8. `__linkback` (`__button`, `__code`, `__copy`) - `link-back-button-code`
9. `__tip` - `tip-jar-support`
10. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text` | body text |
| `--ik-accent`, `--ik-accent-soft` | heading bars, bullets, buttons |
| `--ik-border`, `--ik-lace` | box borders and lace scallops |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-w1`, `--ik-w2` | moth wing colours (set per card with the `--a1`..`--a4` classes) |

Slots: site name, tagline, nav groups, project banner text, adopt names, link-back code.

## Behaviour
The adopt buttons toggle and remember their state in `localStorage` under `ik:lace-butterfly-portal`. The copy button uses the clipboard and falls back to selecting the code. Moths drift, banners shimmer and flap; reduced motion stops all three.

## Accessibility
Real links and buttons, visible focus rings, `aria-pressed` on adopt buttons, `aria-current` in the nav. Dark plum text on cream; white on plum for bars.

## Remix ideas
- Swap lace for gingham and moths for bees to make a market-stall portal.
- Midnight version: dark navy surfaces, gold moths, silver lace.
- Turn the adopt cards into a commission slot tracker with open and closed states.
