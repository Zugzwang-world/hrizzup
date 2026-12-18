# Pinned link list
A link-in-bio list where one pinned entry sits taped at the top, bigger and pinker, and you can re-pin any other link.

## What it is
A personal links page with a pinned post: the one thing you want everyone to see first stays above the rest, wearing a strip of yellow tape. Visitors on your own copy can move the pin to any other link, and the choice is remembered.

## Seen on
- [badgraph1csghost.neocities.org](https://badgraph1csghost.neocities.org/): a pinned post at the top of the link list.

Ours is an original rebuild of the idea, with our own band, links and copy.

## Anatomy
- `.ik-pinned-link-list` - root and tokens
- `__head`, `__avatar`, `__name`, `__bio` - profile header
- `__list` and `__item` (with `data-ik-id`) - each link card
- `__link` - the clickable title and blurb
- `__pin` - the toggle button
- `__item--pinned` - the state class on the pinned card, which draws the PINNED tape
- `__foot`, `__unpin` - help text and a reset

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-bg`, `--ik-card` | surfaces |
| `--ik-ink`, `--ik-dim` | text |
| `--ik-pink`, `--ik-lime` | accent colours |
| `--ik-tape` | tape colour |

Slots: each item's `data-ik-id`, title, blurb; `data-ik-pinned` on the root names the default pin.

## Behaviour
On the first visit the first link is pinned. Pressing a pin moves that link to the top and marks it; pressing it again unpins. The choice is saved in `localStorage` under `ik:pinned-link-list`. The rest keep their original order. "Unpin all" clears the pin. Cards lift a little on hover; reduced motion disables the lift.

## Accessibility
Pin buttons announce their state with `aria-pressed` and name the link they act on; focus stays on the pin after a move; the pinned status is written as a word; contrast is light text on near-black.

## Remix ideas
- A soft pastel "bulletin board" with a real pushpin graphic and slight card rotation.
- A terminal listing where the pinned item is the first line with a star.
- Feed-style cards with timestamps where pinning overrides the newest-first order.
