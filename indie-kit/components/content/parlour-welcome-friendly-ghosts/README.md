# Parlour welcome (friendly ghosts)
A haunted-house host greets visitors, promises the ghosts are mostly friendly, and reports on each room.

## What it is
A gilt-framed welcome card with a ghostly housekeeper's portrait and speech, plus four room buttons. Pressing one shows who lives there and a friendliness meter.

## Seen on
Observed on [hillhouse.neocities.org](https://hillhouse.neocities.org/), where the house owner's welcome says the ghosts are mostly friendly. This component is an original rebuild of the idea, with invented house, host and ghosts.

## Anatomy
- `.ik-parlour-welcome-friendly-ghosts` - root card with tokens
- `__frame`, `__portrait`, `__speech` - host portrait (inline SVG) and welcome text (`__kicker`, `__title`, `__text`)
- `__rooms`, `__tabs`, `__room` - the room buttons, each with `data-ik-room`, `data-ik-warmth`, `data-ik-note`
- `__report`, `__note`, `__meter`, `__fill`, `__pct` - the answer and friendliness gauge

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | dark panel behind the card |
| `--ik-surface` | paper of the welcome box |
| `--ik-text` | main text colour |
| `--ik-gold` | frame and button trim |
| `--ik-accent` | outer frame and kicker colour |
| `--ik-glow` | ghost glow and meter tip |
| `--ik-font`, `--ik-display` | body and heading fonts |

Slots: host portrait, welcome text, and any number of room buttons with their notes and 0-100 friendliness.

## Behaviour
Clicking a room marks it pressed, writes its note into the report and fills the meter. Nothing is stored. The portrait bobs gently; with reduced motion it stays still and the meter jumps instead of sliding.

## Accessibility
Room buttons are real buttons with `aria-pressed`; the report is a polite live region; the meter is decorative with the value spelled out in text. Light text on deep plum and dark text on cream both clear 4.5:1.

## Remix ideas
- A seaside lighthouse keeper with fog instead of damask and tide-table rooms.
- A kawaii haunted bakery with pastel ghosts and a sweetness meter.
- A cold-blue sci-fi space station welcome with a friendly AI ghost.
