# Daily path streak ledger
A ruled ledger page stating today's completed walk, a streak of dots and a check-this-page note.

## What it is
A daily status statement: what path was completed, how long the streak is, and a pointer to another page to check for new uploads, with a mark-as-seen button.

## Seen on
[asterion.neocities.org](https://asterion.neocities.org/): a statement of the latest completed determined path, with a page checked for new uploads. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-daily-path-streak-ledger` root, `__head` (`__title`, `__motto`)
- `__latest` (`__stamp`, `__date`, `__path`, `__note`, `__streak`, `__count`)
- `__days` fourteen dots (`is-done`)
- `__check` (`__checktext`, `__fresh`, `__mark`)

## Customise
| Token | Meaning |
|---|---|
| `--ik-font`, `--ik-hand-font` | fonts |
| `--ik-paper`, `--ik-ink`, `--ik-line` | paper and text |
| `--ik-stamp` | stamp colour |
| `--ik-dot`, `--ik-dot-empty` | streak dots |
| `--ik-flag` | links and notice |
| `--ik-width` | ledger width |

Slots: date, path name, note, streak number, the checked page and its notice. Remove `is-done` from a dot for a missed day.

## Behaviour
Mark as seen stores a flag in `localStorage` (`ik:daily-path-streak-ledger`) and changes the notice. The stamp thumps in once; reduced motion skips it.

## Accessibility
Real button and link; notice is a status region; dots carry titles; contrast meets 4.5:1.

## Remix ideas
- A trail-runner's logbook on topographic map paper.
- A neon arcade "daily quest" board.
- A pocket diary with a ribbon marker and pressed leaves.
