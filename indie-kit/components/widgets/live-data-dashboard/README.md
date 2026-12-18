# Live data dashboard
A control-room stack of five simulated live feeds: orbital station track, sunspots, rain radar, moon phase and reservoir levels.

## What it is
A personal "window onto the world" page. Every panel looks like a live feed and updates on a timer, but all data is computed locally from the clock (no network), so it works offline and anywhere. To go truly live, replace the `update()` maths with a fetch from your own data source.

## Seen on
[displayman.neocities.org](https://displayman.neocities.org/): a page that stacks live-data images for a space-station position, solar data, a weather map, a moon phase and reservoir levels. This is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-live-data-dashboard` - root, tokens, `data-ik-tick`
- `__bar` with `__title`, `__clock`, `__tag` - header strip
- `__panel` (`--iss` is wider) with `__label` and `__read` - one per feed
- `__map`, `__sun`, `__radar` (canvas), `__moon`, `__tanks` - the five graphics

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-panel`, `--ik-grid` | surfaces and lines |
| `--ik-green`, `--ik-amber`, `--ik-cyan` | accents |
| `--ik-text` | text |
| `--ik-sea`, `--ik-land` | map colours |
| `--ik-font` | font |
| `--ik-blink-time` | status light blink |

Slots: titles and labels in the HTML, tank names/levels and radar cells in script.js, `data-ik-tick`.

## Behaviour
Every tick the script recomputes the station's position from the time (a simple inclined orbit), the sunspots' drift, the radar frame, the moon age and the water levels. Nothing is stored. The timer stops when the tab is hidden; with reduced motion it updates five times more slowly.

## Accessibility
Graphics carry labels and each has a text readout. Contrast is high on the dark panels. The blink is slower than once per second and stops under reduced motion.

## Remix ideas
- A cosy garden-shed weather station in wood and chalk colours.
- A paper almanac version with ink drawings and one update per day.
- A ship's bridge instrument panel with brass dials.
