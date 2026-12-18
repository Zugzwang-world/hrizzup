# Pop-up cascade
A joke intro where closing a pop-up window makes another, in a staircase, until a "last one" ends it.

## What it is
The old ad-page gag, done kindly: press ENTER and little windows pile up diagonally with silly copy; every close summons the next one. There is always a "Close them all" escape hatch, and the ending is friendly. Use it as a splash page, a 404 joke or an April-fools gate.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-popup-cascade` - root, tokens, `data-ik-delay` (ms between pop-ups), `data-ik-first` (how many open at once)
- `__bar`, `__status`, `__closeall` - live count and the escape hatch
- `__stage` - the clipped play area
- `__door`, `__headline`, `__tag`, `__enter`, `__warn` - the fake storefront, the button that starts it and its fair warning
- `__shelf`, `__deal`, `__item`, `__price` - the bargain tiles with their price tags
- `__pool` - hidden list; each `li` is one pop-up (`data-ik-title`, `data-ik-theme` a to d, text inside)
- `__pop`, `__poptitle`, `__x`, `__popbody`, `__ok` - a generated pop-up
- `__end` - the finish message with a replay button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-page` | storefront colour |
| `--ik-ink` | outlines and text |
| `--ik-hot`, `--ik-cool`, `--ik-sun`, `--ik-lime` | accent colours |
| `--ik-border` | border thickness |
| `--ik-pop-width` | pop-up width |
| `--ik-pop-speed` | pop-in speed |

Slots: the list items in `__pool` (add or remove pop-ups), the headline, tagline, warning and the bargain tiles.

## Behaviour
Enter opens `data-ik-first` pop-ups, one every `data-ik-delay` ms (never faster than about 3 a second). Closing one with the x or OK opens the next until the pool runs out; Escape closes the top one. "Close them all" clears everything and shows the end screen with a replay button. Nothing is stored. Reduced motion removes the pop-in and out animations.

## Accessibility
Pop-ups are `role="dialog"` with labels and real close buttons; the count is a polite live region; the escape hatch is always visible; no flashing. Focus is not stolen when pop-ups appear.

## Remix ideas
- Terminal-green "system warnings" that cascade for a hacker-themed intro.
- A cosy version where each pop-up is a handwritten sticky note with a compliment.
- Pop-ups that scatter randomly instead of stepping diagonally.
