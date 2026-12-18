# Commission status sign
A hanging shop sign that says whether commissions are open or closed, with slot pips and a flip button, driven by one data attribute.

## What it is
The one line every artist's page needs, made a little door sign. The owner sets `data-ik-status` and the slot numbers; visitors see it at a glance.

## Seen on
[koy.fish](https://koy.fish/): a line stating whether commissions are currently open. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-commission-status-line` - root with `data-ik-status`, `data-ik-slots`, `data-ik-total`
- `__hook`, `__sign` - the hanging board
- `__shop`, `__state`, `__line`, `__word` - text
- `__slots`, `__pips`, `__pip` - free and taken slots
- `__desk`, `__flip` - demo-only flip button

## Customise
| Token | Controls |
|---|---|
| `--ik-open`, `--ik-closed` | state colours |
| `--ik-sign`, `--ik-ink`, `--ik-trim` | board, text, frame |
| `--ik-font`, `--ik-display` | fonts |
| `--ik-swing` | swing duration |
| `--ik-lamp` | button colour |

Slots: shop name and the three data attributes. Delete `__desk` on a real site.

## Behaviour
The script draws text and pips from the attributes. Flip toggles the state, swings the sign and remembers the choice in `localStorage` under `ik:commission-status-line`. Reduced motion removes the swing.

## Accessibility
Status is spelled out in words, in an `aria-live` region; the button has visible focus.

## Remix ideas
- A pixel-art vending machine with a lit OPEN lamp.
- A single lowercase line with a coloured dot, for the smallest sidebar.
- A bakery chalkboard with slots drawn as cupcakes.
