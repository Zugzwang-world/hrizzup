# Take my old code footer
A kraft-paper footer that invites visitors to reuse the site's old code, with copyable snippet cards and a "taken" tally.

## What it is
A friendly footer note saying "help yourself": a short welcome, three taped-on recipe cards each holding a small snippet with a Copy button, and a stamped tally of how many times code has been taken.

## Seen on
Observed on [goooby.neocities.org](https://goooby.neocities.org/), whose footer invites visitors to take inspiration and reuse old code. This component is an original rebuild of the idea, with its own wording, art and snippets.

## Anatomy
- `.ik-take-my-old-code-footer` - root footer, holds tokens and `data-ik-tally`
- `__head`, `__title`, `__text` - the welcome
- `__tally`, `__count` - the stamped counter
- `__shelf` and `__card` - list of snippet cards, each with `__name`, `__code` and `__copy`
- `__status` - polite live message after copying
- `__fine` - the small print

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | footer paper colour |
| `--ik-ink` | text and outline colour |
| `--ik-accent` | stamp and button colour |
| `--ik-card` | snippet card paper |
| `--ik-tape` | masking tape on the cards |
| `--ik-code-bg`, `--ik-code-ink` | code box colours |
| `--ik-font`, `--ik-hand` | body and heading fonts |

Slots: the welcome text, each card's name and code, the small print, `data-ik-tally` (starting number).

## Behaviour
Copy writes the card's code to the clipboard (with a fallback for older browsers), announces it, and adds one to the tally, remembered in `localStorage` under `ik:take-my-old-code-footer`. A real site would keep the tally on a server or drop it. With reduced motion the tally does not bounce.

## Accessibility
Real buttons with visible focus, code in scrollable `pre` blocks, and a polite live region confirming each copy. Text is dark on light paper at high contrast.

## Remix ideas
- A terminal look: black screen, green text, and `$ cp` style buttons.
- A pastel sticker-sheet version with each snippet on a heart-shaped card.
- A single wide card for one big stylesheet, with a "download as .css" link.
