# Stats panel with mood face and temperature
A glossy stats panel with a mood face you can change, quirky counters and a room-temperature thermometer line.

## What it is
A "my stats" box for a sidebar: a round face whose mouth, colour and blush follow a mood picker, a list of silly counters, and a thermometer line with a slider. Mood and temperature are remembered.

## Seen on
- [antikrist.lol](https://antikrist.lol/): a stats section with a mood widget and a temperature line. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-status-stats-temperature-mood` - root with tokens and `data-ik-mood`, `data-ik-temp`
- `__title` - gradient title bar
- `__mood` with `__face` (inline SVG: `__head`, `__eyes`, `__mouth`, `__blush`), `__mood-name`, `__picker`
- `__stats` with `__list` of counters
- `__temp` with `__temp-line`, `__temp-out`, `__tube`, `__mercury`, `__range`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-panel`, `--ik-chip` | panel and row backgrounds |
| `--ik-ink` | text and outlines |
| `--ik-edge` | frame and accent |
| `--ik-title-a`, `--ik-title-b` | title gradient |
| `--ik-face` | default face colour |
| `--ik-cold`, `--ik-hot` | thermometer ends |

Slots: stat rows, the title, `data-ik-mood` (0 grim to 4 giddy) and `data-ik-temp` in degrees.

## Behaviour
Picking a mood redraws the mouth, tints the face and updates the text. Moving the slider fills the thermometer and names the temperature (frosty to sauna). Both values are saved in `localStorage` under `ik:status-stats-temperature-mood`. Reduced motion stops the blink and the transitions.

## Accessibility
Mood buttons report `aria-pressed`; the mood text is a polite live region; the slider has a visible label and an output. The face is decorative and hidden from assistive tech.

## Remix ideas
- Pixel-art face on a green handheld LCD with chunky dither for a game-console look.
- Weather-station version: swap the face for a sun and cloud that follow the temperature.
- Gothic version: bat-and-moon moods, "room temperature: crypt".
