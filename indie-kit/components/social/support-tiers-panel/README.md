# Support tiers panel
Three ticket-stub membership tiers with perk lists, a monthly or yearly switch and three support buttons (club, tip cup, shop).

## What it is
A "support me" panel for a creator's site: tiered memberships shown as circus tickets, a billing switch, a summary of what you picked and the three classic buttons beneath. The demo is a fictional magician's cabinet-of-curiosities page.

## Seen on
Observed on [erikhoudini.com](https://erikhoudini.com/): support panels with tiered membership lists and membership, tip and shop buttons. Ours is an original rebuild of the idea, with invented tiers, perks and platform names.

## Anatomy
- `.ik-support-tiers-panel` - root and tokens
- `__head`, `__kicker`, `__title`, `__lead` - heading block
- `__bill`, `__cycle` - monthly or yearly switch
- `__tiers`, `__tier` (`--hot`, `--chosen`), `__ribbon`, `__tier-name`, `__price`, `__amount`, `__per`, `__perks`, `__choose` - tier tickets
- `__summary` - what you picked
- `__shops`, `__btn` (`--club`, `--cup`, `--shop`) - outbound buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | text and headline fonts |
| `--ik-paper`, `--ik-ink` | panel and text |
| `--ik-red`, `--ik-gold`, `--ik-navy` | the ticket palette |
| `--ik-hot` | highlighted tier background |

Slots: kicker, title, lead, tier names, prices (`data-ik-price`), perks, button labels and links.

## Behaviour
Switching to yearly multiplies the price by 10 (two months free). Choosing a ticket highlights it and writes the summary; the choice and the billing cycle are saved in `localStorage` under `ik:support-tiers-panel:*`. Buttons are demo links that go nowhere. Nothing animates beyond a hover lift, removed with reduced motion.

## Accessibility
Real buttons with `aria-pressed`, a polite summary, visible focus; perks are a plain list; colours keep strong contrast.

## Remix ideas
- A pixel-arcade "insert coin" tier selector.
- A quiet minimal three-column pricing table.
- A cosy bakery menu with tiers named after pastries.
