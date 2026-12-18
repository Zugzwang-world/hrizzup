# Ballot slip OS poll
A one-question punch-card ballot ("Which operating system do you use?") with Vote and Results buttons and stepped result bars.

## What it is
The simplest possible poll: five radio choices, a Vote button and a Results button. Choices are punched holes, results are ribbed bars on a card with a clipped corner. Your vote is added to some made-up neighbours' votes and remembered.

## Seen on
Inspired by the "which operating system do you use?" poll with Vote and Results buttons on [howsoonisnow.org](https://howsoonisnow.org/). This is an original rebuild of the idea, with its own code, art and copy (the operating systems are invented).

## Anatomy
- `.ik-ballot-slip-os-poll` - the form root; `data-ik-seed` holds the starting counts
- `__strip` - the printed header band
- `__fieldset`, `__question`, `__choices` - the question and its `__choice` rows (`__hole`, `__name`)
- `__buttons` - `__vote`, `__results`, `__reset`
- `__msg` - status line; `__tally` - result rows (`__row`, `__label`, `__track`, `__fill`, `__pct`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-card`, `--ik-card-edge` | card paper and edge |
| `--ik-ink`, `--ik-print` | text and orange print colour |
| `--ik-hole` | punched hole fill |
| `--ik-bar`, `--ik-bar-bg` | result bars |
| `--ik-stamp` | status and focus colour |
| `--ik-fill-time` | bar fill speed |

Slots: the question, each choice's text, and `data-ik-seed` (comma-separated starting counts, one per choice).

## Behaviour
Vote needs a choice, saves it to `localStorage` key `ik:ballot-slip-os-poll` and shows results with your vote added. Results toggles the bars without voting. Clear my vote removes it. A real poll would post to a server instead. Reduced motion draws the bars at full length immediately.

## Accessibility
Real radio buttons in a fieldset with a legend, keyboard operable, with a visible focus ring on the hole. Status text is a live region and percentages are plain text.

## Remix ideas
- A chalkboard tally with chalk strokes for bars.
- A tiny terminal poll with ASCII bars.
- A raffle-ticket stub that tears off when you vote.
