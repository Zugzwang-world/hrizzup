# Time-of-day theme picker
A pill selector for auto, morning, afternoon, sunset and night that re-lights a hill-and-sky scene and a greeting card.

## What it is
Five light settings for a whole page. "Auto" reads the visitor's own clock; the others lock a time. Each one swaps a set of tokens (sky, sun or moon, hills, card colours), so the same markup looks like a different hour.

## Seen on
[kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/): a selector for auto, morning, afternoon, sunset and night themes. This is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-time-of-day-theme-picker` - root; gets one of `--morning`, `--afternoon`, `--sunset`, `--night`
- `__sky` with `__orb`, `__cloud`, `__stars`, `__hill` - the scene
- `__choices`, `__legend`, `__choice` - the radio pills
- `__card` with `__kicker`, `__hello`, `__text` - sample content

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom` | sky gradient |
| `--ik-orb`, `--ik-orb-x`, `--ik-orb-y` | sun/moon |
| `--ik-hill-far`, `--ik-hill-near` | hills |
| `--ik-card`, `--ik-text`, `--ik-accent` | content colours |
| `--ik-stars` | star visibility |
| `--ik-font`, `--ik-fade` | font and fade time |

Each theme is only a block of token values, so a new time (for example "dawn") is one more modifier class, one more pill and one more entry in `THEMES`.

## Behaviour
The choice is stored in `localStorage` (`ik:time-of-day-theme-picker`). Auto uses the local hour: 5-11 morning, 12-16 afternoon, 17-19 sunset, otherwise night, and rechecks once a minute. Reduced motion removes the fades and the drifting clouds.

## Accessibility
A real radio group with a legend, visible focus, text labels, and contrast checked in every theme.

## Remix ideas
- Pixel-art skyline with lit windows at night.
- Seasons instead of hours: spring, summer, autumn, winter.
- A cat that sleeps in the sun until sunset, then prowls.
