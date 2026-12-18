# Year in pixels
A 12 by 31 mood tracker grid: pick a feeling from the paintbrush list and colour in the days.

## What it is
One small square per day of the year, months across and days down, in kawaii pastels. Choose a mood (great, good, meh, low, rough, or the eraser), then click or drag across days to paint them. Tallies for each mood update next to the brush list. A sample year is pre-filled so the grid never looks empty.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-year-in-pixels` - root; `data-ik-year` and `data-ik-sample-until` (a `month-day` cutoff for the sample fill)
- `__head`, `__title`, `__sub` - heading
- `__grid` - the built grid, with `__hdr` (month letters), `__day` (day numbers), `__cell` (one button per real day) and `__gap` (days that do not exist)
- `__brush`, `__mood`, `__chip`, `__n` - the mood picker with tallies
- `__read`, `__reset` - readout line and reset button

## Customise
| Token | Controls |
|---|---|
| `--ik-card` | card colour |
| `--ik-ink` | text colour |
| `--ik-border` | frame and accent |
| `--ik-empty` | colour of unlogged days |
| `--ik-great`, `--ik-good`, `--ik-meh`, `--ik-low`, `--ik-rough` | the five mood colours |
| `--ik-font`, `--ik-hand` | fonts |

Slots: the year, the sample cutoff, title and subtitle. Rename moods by editing the labels and the `MOODS` list in the script.

## Behaviour
The script builds the grid for the year (leap years handled), fills a seeded sample up to the cutoff, and lets you paint with a click or by dragging. Data is saved in `localStorage` as `ik:year-in-pixels:<year>`. "reset" returns to the sample. There is no animation.

## Accessibility
The grid is a set of buttons with labels like "Mar 5: good", navigated by arrow keys, Home and End (one tab stop). The brush is a radio group; the readout is polite. Colours are paired with text tallies and labels, so colour is never the only signal.

## Remix ideas
- A dark space version where each day is a star that glows by mood.
- Knitted-scarf style stripes, one row per month.
- A habit tracker with just two states and a streak counter.
