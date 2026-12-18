# Systems status table
A green-phosphor status board listing the services of your life, each with an OK mark you can flip, plus a self-check sweep.

## What it is
A joke "systems status" page in the style of a hosting company's uptime board, but for a personal life: kettle, wifi, houseplant, cat supervision. A headline lamp summarises everything ("ALL SYSTEMS OK", "1 SYSTEM SLOW"). Visitors can press a mark to cycle OK, slow, down, or run a self-check that scans the rows one by one.

## Seen on
- [dimden.neocities.org](https://dimden.neocities.org/): a systems status table of services with OK marks. Ours is an original rebuild of the idea, in our own code and copy.

## Anatomy
- `.ik-status-systems-ok-table` - root, holds tokens; `data-ik-verdict` is set by the script
- `__head`, `__title`, `__verdict` (with `__lamp` and `__verdict-text`) - header and live summary
- `__table`, `__caption` - the table; each `tr` carries `data-ik-state` (`ok`, `warn`, `down`)
- `__mark` - the button in each row showing the state
- `__foot` with `__scan`, `__reset` and `__stamp` - controls and the last-checked time

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-bg` | board background |
| `--ik-fg`, `--ik-dim` | main and secondary text |
| `--ik-ok`, `--ik-warn`, `--ik-down` | the three state colours |
| `--ik-line` | rules and frame |
| `--ik-size` | base text size |

Slots: edit, add or remove `tr` rows; set each row's `data-ik-state`; change the title and caption.

## Behaviour
Pressing a mark cycles OK, slow, down and updates the headline and the time stamp. Self-check marks every row as "checking" and settles them one at a time. Reset restores the markup's states. The current states are saved in `localStorage` under `ik:status-systems-ok-table`. With reduced motion the lamp stops pulsing and the sweep is instant.

## Accessibility
A real table with column and row headers. Each mark button has a label like "Kettle: OK. Press to change." The verdict is a polite live region. Colours are paired with text labels, never colour alone.

## Remix ideas
- A cheerful pastel "everything is fine" board with heart-shaped marks for a kawaii diary.
- An amber-on-black mainframe look with blinking cursor and uptime percentages.
- Wire the rows to a real feed of your own so the marks show your actual projects.
