# Character (OC) sheet
A fantasy-menu character sheet for an original character: pixel portrait, stat bars, bio facts, backstory and trait tags.

## What it is
Original-character fans keep reference sheets for their creations. This one borrows the look of an old role-playing game status screen: a double gold frame, stat bars that fill in steps and a portrait drawn from 16 by 20 coloured squares.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [numbersstory.com](https://numbersstory.com/) - Character directory and Tidbits directory.
- [spotofmummery.com](https://spotofmummery.com/) - RP Profile reference for the character.

## Anatomy
- `.ik-character-oc-sheet` - root, tokens
- `__head` - `__name` and `__class`
- `__grid` - three-column layout that collapses to one
- `__portrait` - inline pixel SVG plus caption
- `__panel` (and `--wide`) - boxed sections, each with a `__title`
- `__stats` - rows with a label, `__bar` and the number; each `li` sets `--ik-v` (0 to 1)
- `__bio` - definition list; `__tags` - trait chips

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | everything |
| `--ik-bg`, `--ik-panel` | sheet and panel backgrounds |
| `--ik-text`, `--ik-muted` | text and panel borders |
| `--ik-border`, `--ik-border-dark` | the double frame |
| `--ik-accent` | headings and tags |
| `--ik-bar-bg`, `--ik-bar-fill` | stat bars |
| `--ik-grow-time` | bar fill time |

Slots: redraw the portrait (swap the `rect`s), rename the stats, change each bar's `--ik-v` value.

## Behaviour
No script. On load the bars grow from empty in 12 steps. With reduced motion they are simply full.

## Accessibility
Every stat is also given as a number. Portrait is described. Text is high contrast on dark panels. Reduced motion removes the growth.

## Remix ideas
- A pastel "dating sim" profile with hearts instead of bars.
- A tabletop-gaming sheet on aged parchment with a handwriting font.
- A sci-fi crew dossier in green monochrome with a scanline overlay.
