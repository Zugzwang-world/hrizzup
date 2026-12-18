# View milestone log with ranking
A ledger of the dates your view counter reached round numbers, plus a page ranking table.

## What it is
A brag-sheet for visitor numbers: a running total, a log of every round number you passed and when, and a table of your most viewed pages. The demo's button adds visits so you can watch a milestone get logged.

## Seen on
[3599.neocities.org](https://3599.neocities.org/): a log of dates the view counter hit round numbers and a ranking table. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-view-milestone-log-ranking` - root (`data-ik-views`, `data-ik-step`)
- `__total`, `__num` - running total
- `__log` - milestone entries, newest first
- `__table` - ranking table
- `__visit`, `__reset` - demo controls

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-ink` | paper and text |
| `--ik-accent`, `--ik-hi` | accent and highlight |
| `--ik-line` | rules |

Slots: title, starting total, milestone step, earlier log entries, page names.

## Behaviour
Each simulated batch of visits raises the total; crossing a multiple of the step adds a dated log entry. The total is saved in `localStorage` (`ik:view-milestone-log-ranking`). A real site would read counts from a server. Reduced motion removes the pop.

## Accessibility
Real table with column headers; total announced politely; buttons are native.

## Remix ideas
- A lab notebook with graph paper.
- Neon arcade high-score board.
- A fishing log where milestones are catches.
