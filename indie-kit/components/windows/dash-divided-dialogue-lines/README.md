# Dash-divided dialogue lines
An RPG dialogue window where every spoken line starts under a dashed divider, building up a readable conversation with a portrait and choices.

## What it is
A chat with a lighthouse keeper in the style of an old role-playing game: pixel portrait, chunky window, and a log in which each line begins with a dashed rule, so the page reads like a script as it grows. One choice point lets the visitor pick what to ask. Older lines dim as new ones arrive.

## Seen on
- [sicksadlibrary.neocities.org](https://sicksadlibrary.neocities.org/): short dialogue lines each preceded by a dash divider, read as a conversation with the place. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-dash-divided-dialogue-lines` - root window
- `__bar`, `__title`, `__pips` - title bar
- `__portrait` - pixel SVG face and caption
- `__log` - the scrolling conversation; each `__line` holds a `__rule` (the dash divider), `__who` and `__text`; `--you` and `--old` are modifiers
- `__actions`, `__next`, `__choice` - the buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-frame`, `--ik-frame-dark` | window frame |
| `--ik-bar`, `--ik-bar-text` | bar and buttons |
| `--ik-panel`, `--ik-text` | conversation area |
| `--ik-name`, `--ik-you` | speaker colours |
| `--ik-dash` | divider colour |
| `--ik-type-speed` | milliseconds per letter |

Slots: the `NODES` array at the top of `script.js` (each node has `who`, `text`, optional `you`, `choices: [[label, nodeIndex]]` and `go`).

## Behaviour
The scene opens mid-conversation: the first two lines are already shown whole, so the panel is never empty at rest. After that, lines type out letter by letter; pressing next while typing finishes the line, pressing it again moves on. Choices jump to a branch which rejoins the main story. At the end "talk again" restarts. Nothing is stored. With reduced motion, lines appear whole.

## Accessibility
The log is a polite live region you can focus and scroll with the keyboard. Focus stays on the next or choice button. Cream text on navy passes 4.5:1. Dim old lines remain above 4.5:1.

## Remix ideas
- A visual-novel version with a full-width text box and a character sprite.
- A terminal version where the dashes are prompt lines and the keeper is a daemon.
- A haunted-house version with flickering candle-yellow text and a ghost portrait.
