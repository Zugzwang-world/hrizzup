# Redacted bars
Words hidden under black censor bars that slide away on click, with a security-clearance dial that opens them by level.

## What it is
A declassified-document effect. Each secret sits under a rough black bar; pressing it slides the bar off to reveal highlighted text, and the clearance buttons open every bar up to a chosen level. When all are open, a green DECLASSIFIED stamp thumps down. The demo is a typed incident report clipped inside a manila folder.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-redacted-bars` - root (the sheet), holds tokens and `data-ik-clearance`
- `__bar` - a redactable phrase (button) with `data-ik-level` (1 to 3) and `aria-expanded`; its black strip is the `::after`
- `__txt` - the hidden text inside it
- `__foot`, `__levels`, `__level` (`data-ik-clearance`), `__seal` - clearance dial and stamp
- `__head`, `__title`, `__stamp`, `__fields`, `__p`, `__clip` - the document dressing

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-folder`, `--ik-ink` | sheet, folder and typing colours |
| `--ik-bar` | colour of the censor bars |
| `--ik-reveal` | highlight behind revealed words |
| `--ik-stamp` | red stamp colour |
| `--ik-font` | typewriter font |
| `--ik-time` | how fast bars slide |

Slots: the redacted phrases and their `data-ik-level`, the document text, the start clearance.

## Behaviour
Clicking a bar toggles it. A clearance button opens every bar whose level is at or under the chosen number and closes the rest. The seal appears when every bar is open. Nothing is stored. With reduced motion bars and the stamp switch instantly.

## Accessibility
Bars are real buttons with `aria-expanded`. While hidden, the text is `aria-hidden` and the button is named "Redacted, press to reveal", so the secret is not read out. Dial buttons use `aria-pressed`. Focus rings are thick and red.

## Remix ideas
- A spy-comic panel where the bars are torn tape strips.
- A diary with scribbled-out words that fade clear when you hold the page up to a "lamp" toggle.
- A leaked-memo parody with a shredder button that slides all the bars away.
