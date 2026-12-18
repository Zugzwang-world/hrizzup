# Goal progress bars
A green-screen goals board: segmented bars you nudge up and down with buttons, with an overall percentage.

## What it is
A personal year-goals tracker in terminal style. Each goal has a name, a count, a segmented bar and plus/minus buttons; finished goals blink COMPLETE. Your numbers are remembered.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [silvallyplushie.neocities.org](https://silvallyplushie.neocities.org/) - Site progress list: each work-in-progress page with percent label, note and image divider as a bar.
- [itinerae.shop](https://itinerae.shop/) - Project status table of project, details, status.

## Anatomy
- `.ik-progress-goal-bars` - root and tokens
- `__head` - `__title`, `__sub` with the overall percentage
- `__list` of `__goal` items; each is configured with `data-ik-name`, `-unit`, `-max`, `-value`, `-step` and `-tone` (green, amber, pink, cyan, red). The script builds `__row` (`__name`, `__count`), `__bar` (role `progressbar`, `__fill`) and `__btns` (`__btn`)
- `__foot` - `__log` message and `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | monitor font |
| `--ik-screen`, `--ik-text`, `--ik-dim` | screen, text and dim text |
| `--ik-frame` | bezel colour |
| `--ik-green`, `--ik-amber`, `--ik-pink`, `--ik-cyan`, `--ik-red` | bar tones |
| `--ik-segments` | number of bar segments |

Slots: goal list items in the HTML (add or remove `li`s), title and subtitle.

## Behaviour
Buttons change a goal by its step, clamped between 0 and its maximum. The fill is rounded to whole segments and steps in. Values are saved under `ik:progress-goal-bars`; "reset all" returns to the sample values. Reduced motion removes the bar easing and blinking.

## Accessibility
Each bar is a `progressbar` with a name, min, max, now and spoken value; buttons say what they add or remove; the log is a polite live region. The blinking tag stays under 3 flashes per second and stops with reduced motion.

## Remix ideas
- Cottagecore seed packets with plant-growing bars.
- A glossy pill-shaped download manager.
- Sticker-book style goals where each step fills in one star sticker.
