# Library due-date card
An old library checkout card in its pocket, with a rubber date stamp that inks the next due date.

## What it is
A "who borrowed this" card for a reading list, a lending library of zines or a log of anything passed between friends. Press the stamp and the next free line gets a purple due date and a borrower.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-library-due-card` - root with tokens and `data-ik-days`
- `__scene` holding `__card` (`__head`: `__call`, `__title`, `__author`; `__cols`; `__rows` of `__row` with `__date` and `__who`; `__note`) and `__pocket`
- `__side` with `__stamp` (`__handle`, `__block`), `__status` and `__reset`
- `--stamped` and `--fresh` row modifiers are added by the script

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | printed and handwritten font stacks |
| `--ik-card`, `--ik-ink` | card and printed text |
| `--ik-line` | ruled lines |
| `--ik-ink-stamp` | date stamp ink |
| `--ik-pocket`, `--ik-wood` | pocket and stamp handle |
| `--ik-press-time` | stamp press speed |

Slots: call number, title, author, the pre-stamped rows (each with `data-tilt` in degrees) and `data-ik-days` for the loan period. Borrower names live in an array at the top of `script.js`.

## Behaviour
Each press stamps today's date plus the loan period on the first empty row, with a random tilt and a random borrower, and it thunks in. Added rows are saved in `localStorage` under `ik:library-due-card`; "clear my loans" removes them. Reduced motion disables the animation.

## Accessibility
Buttons are native and focus-visible. The status line is a polite live region. Dates are real text, not images. Text contrast is high on the manila card.

## Remix ideas
- A modern self-checkout slip in thermal-print grey.
- A school-library card in blue ink with cartoon doodles in the margins.
- A seed-library card with green stamps and plant names.
