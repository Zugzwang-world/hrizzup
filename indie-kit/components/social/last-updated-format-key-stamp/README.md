# Last updated stamp with format key
A rubber-stamped "Last Updated" date with its format spelled out in brackets, a format switcher and a tiny change log.
## What it is
A status card for a splash or home page: the date of the last update stamped in red, the
format key underneath (`[DD.MM.YYYY]`) so nobody misreads 09.12 as September, a
"days ago" tag and three recent changes.
## Seen on
- [tapeykatt.neocities.org](https://tapeykatt.neocities.org/): a "Last Updated" line with the date format written in brackets. Ours is an original rebuild of the idea, with our own code, art and text.
## Anatomy
- `.ik-last-updated-format-key-stamp`: the card (root), carries `data-ik-date`
- `__kicker`, `__title`: small top line and heading
- `__date` with `__seg` and `__sep`: the stamped date
- `__key`: the bracketed format key
- `__note`: aside in small print
- `__controls`, `__btn`, `__ago`: format switcher and "days ago" tag
- `__log`: recent changes list
## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | card background |
| `--ik-ink` | main text |
| `--ik-stamp` | stamped date |
| `--ik-accent` | heading, button, card shadow |
| `--ik-border` | borders and divider |
| `--ik-muted` | small print |
| `--ik-font-head` | heading and date font |
| `--ik-font-body` | body font |
| `--ik-date-size` | size of the date |

Slots: kicker, title, `data-ik-date` (YYYY-MM-DD), note, log entries.
## Behaviour
The script writes the date in the chosen format, updates the bracketed key to match, works
out how many days ago the date was, and cycles three formats when the button is pressed. The
chosen format is remembered in `localStorage` under `ik:last-updated-format-key-stamp`.
Without JavaScript the hand-written date and key stay as they are.
## Accessibility
The switcher is a real `<button>` with a visible focus ring; the date is plain text. The only
motion is the button's press nudge, so `prefers-reduced-motion` needs no extra handling.
## Remix ideas
- A green-screen terminal readout: `LAST_MOD [YYYY-MM-DD]` in phosphor monospace.
- A library due-date card with a purple ink stamp and lined paper.
- A tiny pastel footer line with heart separators instead of dots.

Note: the chosen format is stored under one localStorage key, so every stamp on a page shares the same format choice.
