# World time and population panel
A pet world's status plaque: an analog clock in the world's own time zone, a digital readout, a slowly growing population and a shop note.

## What it is
A status plaque for a small invented world, the kind a pet-site portal shows on its front page: a big analog clock running on the world's own time zone, the same time as a glowing digital readout, a population that ticks up now and then as new critters move in, and one more line of town gossip. All names and text are invented.

## Seen on
- [jellyworld.neocities.org](https://jellyworld.neocities.org): a pet-world portal with a clock in its own standard time beside a world population label. Ours is an original rebuild of that idea, drawn and coded from scratch.

## Anatomy
- `.ik-world-time-population-panel`: the plaque.
- `__title`: the pill-shaped heading.
- `__row`: wraps the clock and the stats.
- `__face` (SVG) with `__rim`, `__tick`, `__hand--hour`, `__hand--min`, `__hand--sec` and `__pin`.
- `__stats` (a `dl`) with `__stat` rows; `__digital` readouts (`[data-ik-time]`, `[data-ik-count]` with `__digital--count`) and `__note`.

## Customise
| Token | Controls |
|---|---|
| `--ik-panel` | plaque background |
| `--ik-ink` | outlines, shadow, text |
| `--ik-moss` | title pill, ticks, display rims |
| `--ik-face` | clock face |
| `--ik-hand`, `--ik-second` | hands and centre pin |
| `--ik-led`, `--ik-led-bg` | digital readouts |
| `--ik-font-head`, `--ik-font-mono` | fonts |
| `--ik-radius`, `--ik-border` | corner rounding and outline thickness |

Slots: the title, the time zone name, `data-ik-offset` (hours from UTC, decimals allowed), `data-ik-population` (the starting count) and the third stat line.

## Behaviour
Once a second the script works out the time at `data-ik-offset` hours from UTC, turns the three hands and writes the digital time; every few seconds the population may grow by one. The timer pauses while the tab is hidden. Nothing is stored.

## Accessibility
The clock face is a labelled picture; the time and population are plain text in a description list and are not announced on every tick. With reduced motion the second hand is hidden and never turned; the hour and minute hands still show the time.

## Remix ideas
- "Make it a spooky crypt clock: bone ticks, a candle-flame second hand and a ghost population."
- "Turn it into a space station plaque with an orbit-time zone and a crew count."
- "Shrink it into a sidebar badge with only the digital readout and a tiny clock icon."
