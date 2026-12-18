# LCD digital clock
A seven-segment LCD wristwatch clock with ghost segments, AM/PM flags, 12/24h button, backlight and a pretend alarm light.

## What it is
A little plastic digital watch face. Each digit is seven clipped segments; unlit ones stay faintly visible, like real LCD glass.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [tabf5.com](https://tabf5.com/) - Date stamp and live clock with timezone in the header, filled in by script.

## Anatomy
- `.ik-clock-digital-lcd` - root and token holder
- `__case`, `__badge` - the watch body and its printed badge
- `__screen`, `__flags`, `__digits`, `__date` - the display
- `__digit`, `__seg` - one digit and its segments (a to g)
- `__colon` - the blinking colon
- `__btn` - MODE 12/24, LIGHT, ALARM buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-case`, `--ik-case-edge` | case and bevel |
| `--ik-lcd`, `--ik-lcd-ghost`, `--ik-ink` | glass, unlit and lit segments |
| `--ik-light` | backlight |
| `--ik-button` | button face |
| `--ik-font`, `--ik-digit-h` | text font, digit size |

Slots: badge text, `data-ik-24h` ("true"/"false"), `data-ik-seconds` ("false" hides seconds).

## Behaviour
Ticks every second (paused while the tab is hidden) and lights segments from the local time. MODE toggles 12/24h and remembers the choice in `localStorage` under `ik:clock-digital-lcd:24h`. LIGHT toggles backlight; ALARM toggles a decorative indicator only. With reduced motion the colon stays lit.

## Accessibility
Segments are `aria-hidden`; a visually hidden string holds the time. Buttons show state with `aria-pressed` and have visible focus rings. Colon blinks at 0.5 Hz.

## Remix ideas
- Amber-on-black VCR display with a tiny "REC" dot.
- Pink translucent jelly watch with a matching strap.
- A kitchen-oven clock with a cooking timer button.

The demo page sets the watch on a bedside shelf at night (lamp, wallpaper, water glass), drawn in CSS gradients on the stage only.
