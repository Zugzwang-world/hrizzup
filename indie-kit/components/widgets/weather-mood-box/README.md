# Weather mood box
A glossy pretend-weather widget that invents plausible sky, temperature and a mood line from the season and hour, with no network.

## What it is
A fake forecast for a made-up town. The sky is picked from a weighted list for the current season, seeded by the date and four-hour block, so it stays steady for a while. "Ask again" re-rolls.

## Seen on
Common indie-web pattern.

## Anatomy
- `.ik-weather-mood-box` - root, tokens, `data-ik-*` config
- `__bar`, `__place`, `__fake` - title bar with a "100% invented" tag
- `__icon` - SVG weather drawing built by the script
- `__temp`, `__sky` - reading
- `__mood` - the one-line mood
- `__btn` - unit toggle and re-roll; `__fine` - fine print

## Customise
| Token | Controls |
|---|---|
| `--ik-bar-top`, `--ik-bar-bottom` | title gloss |
| `--ik-panel`, `--ik-panel-line` | body and borders |
| `--ik-text`, `--ik-temp` | text and temperature |
| `--ik-button` | button accent |
| `--ik-icon-main`, `--ik-icon-cloud` | icon colours |
| `--ik-font` | font |

Slots: `data-ik-place`, `data-ik-hemisphere`, the `MOODS` and `SEASONS` tables, fine print.

## Behaviour
Season from the month, day or night from the hour, weather by seeded weighted pick, temperature from a seasonal base plus a daily curve. The unit choice is stored in `localStorage` under `ik:weather-mood-box:unit`. Sun spin and rain are CSS loops; reduced motion turns them off.

## Accessibility
Mood and reading are in a polite live region; the icon is `aria-hidden`; buttons are native. Rain drops fade slowly, well below 3 per second.

## Remix ideas
- A cottagecore weather-vane card that reports "good day for jam".
- A spooky almanac that only ever predicts fog and ravens.
- A pixel weather station with a green terminal readout.
