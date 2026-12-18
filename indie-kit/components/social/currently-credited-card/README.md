# Currently: credited picture card
A glossy "what I'm into" box with a picture and its artist credit.

## What it is
A y2k-style card: on the left a night-window illustration with a credit line giving the (invented) artist and "shared with permission"; on the right three rows for what is being watched, read and listened to. Press a row to open a progress bar and a note.

## Seen on
- [vanillamilkshake.neocities.org](https://vanillamilkshake.neocities.org/) - a stats box of what is currently watched, read and listened to, with a credited picture. Ours is an original rebuild of the idea; the art, titles and artist name are invented.

## Anatomy
- `.ik-currently-credited-card` - root section
- `__bar`, `__title`, `__dots` - title bar
- `__pic` with an inline SVG and `__credit` - the picture and its credit line
- `__item`, `__toggle`, `__kind`, `__what` - one row's button
- `__panel`, `__prog` - the opened note and progress bar (its inner span takes `data-fill` as a percentage)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ink` | font and text |
| `--ik-bar-a`, `--ik-bar-b` | title bar gloss |
| `--ik-card`, `--ik-border`, `--ik-chip` | card, outline, row tint |
| `--ik-accent` | focus ring |
| `--ik-fill-a`, `--ik-fill-b` | progress bar |

Slots: the SVG, the credit line (always keep a credit), and each row's text and fill percentage.

## Behaviour
Pressing a row opens it and closes the others; pressing the open row closes it. The progress bar grows on open. Nothing is stored. Reduced motion shows the bar already filled.

## Accessibility
Row buttons announce expanded or collapsed; panels use `hidden`. Progress is given as text in the label and the note. The credit is plain visible text.

## Remix ideas
- A zine layout with the picture taped on and handwritten lines.
- A terminal "now.txt" with the credit as a comment line.
- Add a "recently finished" shelf beneath the three rows.
