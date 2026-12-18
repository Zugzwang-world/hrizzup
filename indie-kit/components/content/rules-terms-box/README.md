# Rules and terms box
Parchment house-rules scroll with expandable rules, a read-to-the-end unlock, an agree checkbox and an enter button.

## What it is
The "read the rules first" gate that clubs, shrines and chat rooms put in front of their members: numbered rules you can expand, a box you can only tick once you have scrolled to the end, and a button that stays shut until then.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-rules-terms-box` - root and tokens
- `__head`, `__kicker`, `__title`, `__sub` - ribbon heading
- `__scroll` - the scrolling region; `__list` holds the numbered rules, each a `<details>`
- `__end` - end-of-scroll marker
- `__gate` with `__agree`, `__check`, `__enter` - the agreement controls
- `__msg` - live status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | body and rule heading fonts |
| `--ik-parchment`, `--ik-ink`, `--ik-border` | paper, text and frame |
| `--ik-gold`, `--ik-ribbon`, `--ik-ribbon-text` | trim and ribbon |
| `--ik-scroll-h` | height of the scroll area |

Slots: title, subtitle, rules (add another `<li><details>`), the agree sentence and button label.

## Behaviour
The checkbox unlocks when the scroll area reaches its bottom (or if the content never needs scrolling). Ticking enables the button; pressing it plays a short glow and remembers the choice in `localStorage` under `ik:rules-terms-box`.

## Accessibility
Native `<details>`, checkbox and button. The scroll area is keyboard focusable so arrow keys scroll it, and the status line is polite. Reduced motion removes the glow.

## Remix ideas
- A terminal "LICENSE.TXT" pager with green text and a [y/n] prompt.
- A Y2K chat-room "community guidelines" dialog with chunky bevels.
- A spooky haunted-house waiver with a wax seal on the enter button.
