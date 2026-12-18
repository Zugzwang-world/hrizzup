# Moon table footer
A table-built page footer with an About-the-moon banner and a row of eight tiny bobbing moon phases, tonight's one glowing.

## What it is
An old-school footer that really is a `<table>`: a wide banner cell with a drawn moon over a pine line and one sentence about tonight, a row of eight little phase buttons, and a readout row. The script works out today's real phase and marks it.

## Seen on
- [forestfolke.neocities.org](https://forestfolke.neocities.org/): a footer table with an about-the-moon banner and a row of tiny animated pictures. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-moon-table-footer` - root `<footer>`
- `__table`, `__caption` - the table and its caption
- `__banner`, `__scene`, `__about` - the banner cell, its SVG scene and the sentence
- `__row`, `__phase` - the eight phase buttons; `__lit` and `__dark` are the two halves of each drawing; `__phase--tonight` marks today
- `__readout` - the explanation row
- `__small` - small print line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | serif font |
| `--ik-sky`, `--ik-sky-2` | night colours |
| `--ik-text`, `--ik-dim` | text colours |
| `--ik-lit`, `--ik-shade` | moon light and shadow |
| `--ik-line` | table borders |
| `--ik-glow` | highlight for tonight and selected phase |
| `--ik-twinkle` | bob period |

Slots: the caption, the banner scene (any SVG or image), the phase sentences in `FACTS`.

## Behaviour
The script computes the moon's age from a known new moon and the synodic month, writes the name and age into the banner sentence and adds the glow to tonight's button. Clicking a phase shows its blurb. Nothing is stored. With reduced motion the little moons stay still.

## Accessibility
Semantic table with caption, real buttons with `aria-pressed`, polite readout. Below 480px the phase labels hide to fit eight columns, but the readout still names the chosen phase. Cream text on indigo passes 4.5:1.

## Remix ideas
- A desert version with a copper moon over cacti and sand-coloured table borders.
- A kawaii version with sleepy faces on each phase and pastel pink sky.
- A sea-chart version where the phases are tide marks along a harbour wall.
