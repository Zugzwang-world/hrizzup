# Commission price sheet
Artist's commission page with an open/closed lamp, slot counter, three price cards, add-ons and a live total.

## What it is
The page small artists keep so people can see if commissions are open, how many slots remain, what each style costs and what the extras add up to.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-commission-price-sheet` - root with `data-ik-slots` and `data-ik-taken`
- `__head`, `__title`, `__status` (with `__lamp`, `__open`, `__slots-text`) - name and status
- `__slots` - row of slot boxes built by the script
- `__tiers`, `__tier`, `__card` - radio price cards; `__extras` - checkbox add-ons
- `__total`, `__sum`, `__fine` - estimated total and terms
- `__toggle` - the queue open/close button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand-font` | body and heading fonts |
| `--ik-paper`, `--ik-ink`, `--ik-line` | paper, text, outlines |
| `--ik-accent` | prices and highlights |
| `--ik-open`, `--ik-closed` | status colours |
| `--ik-tile`, `--ik-tile-pick` | price card and selected card |

Slots: shop name, slot counts, prices (the `value` of each input is the dollar amount), extras, terms.

## Behaviour
The script draws the slot boxes, adds up the checked values, and lets the artist close or reopen the queue (a stamp covers the form and inputs are disabled). The open/closed state is stored under `ik:commission-price-sheet`.

## Accessibility
Native radios and checkboxes inside labelled fieldsets; keyboard focus rings on cards; the sum is an `<output>`. Reduced motion removes the card lift.

## Remix ideas
- A pixel-art version with a coin-slot counter for open slots.
- A gothic ledger style with wax-seal "closed" stamp.
- A pastel sticker-sheet where each price card is a peel-off label.
