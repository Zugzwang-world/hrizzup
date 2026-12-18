# Weather mood box
A glossy pretend-weather gadget: invented sky, temperature, mood line, outfit advice and a four-day outlook from the season and hour, no network.

## What it is
A fake forecast for a made-up town, the sort of sidebar gadget that tells visitors more about the site owner than the sky. The sky is picked from a weighted list for the current season, seeded by the date and four-hour block, so it stays steady for a while. Under the reading sit a mood line, three little advice tiles (what to wear, umbrella or not, what the weather is good for) and a four-day outlook. "Ask the sky again" re-rolls everything.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-weather-mood-box` - root, tokens, `data-ik-*` config
- `__bar`, `__place`, `__fake` - title bar with a "100% invented" tag
- `__scene` - the tinted reading panel; the root's `data-sky` and `data-night` (set by the script) change its tint
- `__icon` - SVG weather drawing built by the script
- `__temp`, `__sky`, `__when` - reading, sky name, day part and season
- `__mood` - the one-line mood
- `__facts` with `__wear`, `__brolly`, `__good` - advice tiles
- `__weekhead`, `__week`, `__day` - four-day outlook built by the script (`__sr` holds hidden sky names)
- `__btn` - unit toggle and re-roll; `__fine` - fine print

## Customise
| Token | Controls |
|---|---|
| `--ik-bar-top`, `--ik-bar-bottom` | title gloss |
| `--ik-panel`, `--ik-panel-line` | body and borders |
| `--ik-text`, `--ik-temp` | text and temperature |
| `--ik-button` | button accent |
| `--ik-sky` | sky tint of the reading panel |
| `--ik-icon-main`, `--ik-icon-cloud` | icon colours |
| `--ik-font` | font |

Slots: `data-ik-place`, `data-ik-hemisphere`, the `MOODS`, `BROLLY`, `GOOD` and `SEASONS` tables, the `wear()` thresholds, fine print.

## Behaviour
Season from the month, day or night from the hour, weather by seeded weighted pick, temperature from a seasonal base plus a daily curve; the outlook runs the same pick for the next four afternoons. Fahrenheit is converted on display. The unit choice is stored in `localStorage` under `ik:weather-mood-box:unit`. Sun spin and rain are CSS loops; reduced motion turns them off.

## Accessibility
Mood and reading are in a polite live region; the icon is `aria-hidden`; buttons are native. Rain drops fade slowly, well below 3 per second.

## Remix ideas
- A cottagecore weather-vane card that reports "good day for jam".
- A spooky almanac that only ever predicts fog and ravens.
- A pixel weather station with a green terminal readout.
