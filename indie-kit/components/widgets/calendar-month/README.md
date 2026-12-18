# Month calendar
A spiral-bound wall calendar with month paging, today circled in red pen and starred days that reveal scribbled notes.

## What it is
A paper-look month grid that builds itself for any month. Days listed in `data-ik-marks` get a star; clicking one shows its note below.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [avenue.neocities.org](https://avenue.neocities.org/) - Static month calendar table with a day marked missing.
- [devhank.neocities.org](https://devhank.neocities.org/) - Two month calendar tables with days linking to boards and videos.

## Anatomy
- `.ik-calendar-month` - root page, tokens and `data-ik-*` config
- `__rings` - decorative spiral binding
- `__head`, `__title`, `__nav` - month heading and arrows
- `__grid`, `__dow`, `__days` - the table
- `__day` (`--today`, `--marked`, `--picked`, `--weekend`, `--blank`) - each day button
- `__note` - the note line; `__today` - back-to-today button

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | page and text |
| `--ik-accent` | header band and today circle |
| `--ik-mark` | starred days |
| `--ik-line` | grid lines |
| `--ik-weekend` | weekend text |
| `--ik-font`, `--ik-title-font` | fonts |

Slots: `data-ik-marks` (JSON, keys like `"12-25"` repeat every year), `data-ik-week-start` (0 Sunday, 1 Monday), note hint.

## Behaviour
Builds the grid from the browser's date, pages months with the arrows and returns to today with the button. Nothing is stored. No animation.

## Accessibility
Day cells are buttons with full date labels; today uses `aria-current="date"`; blank cells are disabled and hidden. Notes are announced politely.

## Remix ideas
- A spooky gothic calendar with bat stickers on marked days.
- A pixel-art dungeon planner with treasure chests for events.
- A minimal black-and-white editorial grid with week numbers.
