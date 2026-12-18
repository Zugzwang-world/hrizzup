# Currently: clock and mood lines
A "the time is / I am currently" widget: a live local clock, an activity line that follows the hour, and a window scene whose sun, moon and mug change with time and mood.

## What it is
The classic personal-site status block, with the two lines "the time is" and "i am currently" given a clock and a picture. The picture is a drawn window: the sky turns to night after dusk, the sun or moon travels across it, and a mug on the sill changes colour with the mood you pick.

## Seen on
Observed on [kelprot.neocities.org](https://kelprot.neocities.org/home.html): a local-time clock and a mood image widget under "The time is" and "I am currently" lines. Ours is an original rebuild of the idea, with our own scene.

## Anatomy
- `.ik-currently-clock-mood-lines` - root and tokens (modifiers `--night`, `--cosy`, `--busy`, `--dreamy`, `--gremlin`)
- `__text`, `__small`, `__clock`/`__time`, `__sky-note`, `__doing` - the two lines and the clock
- `__moods`, `__mood` - mood buttons
- `__pic`, `__scene` (SVG: `__sky`, `__stars`, `__orb`, `__hill`, `__frame`, `__sill`, `__mug*`, `__steam`), `__cap` - the picture

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand`, `--ik-mono` | fonts |
| `--ik-card`, `--ik-ink`, `--ik-accent`, `--ik-border` | card colours |
| `--ik-sky`, `--ik-sky-night` | window sky by day and night |
| `--ik-orb`, `--ik-hill` | sun and hills |
| `--ik-wood` | window frame and sill |
| `--ik-mug` | the cosy mug colour |

Slots: the activity table (`DOING`) and mood tails (`TAIL`) in `script.js`, mood names, the sky note.

## Behaviour
Reads the visitor's local clock every second (every 30 seconds with reduced motion, and not while the tab is hidden), updates the sentence and the sun or moon position, and saves the chosen mood in `localStorage` as `ik:currently-clock-mood-lines`. Reduced motion stops the steam and sky transitions.

## Accessibility
The clock is a `time` element; the picture has an accessible label; mood buttons use `aria-pressed`; the activity line is a polite live region.

## Remix ideas
- A pixel-art bedroom with a CRT clock.
- A black-and-green terminal "status.sh" readout.
- A seaside cottage window with a lighthouse beam at night.
