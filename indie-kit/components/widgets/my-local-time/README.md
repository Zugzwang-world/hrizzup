# My local time
"It is 3am for me": the site owner's own time in their own time zone, a sky scene that follows the hour, a friendly greeting and the gap to the visitor's clock.

## What it is
A big clock for wherever the owner lives, over a little hill-and-sky picture where the sun or moon travels across the sky. Under it sit a greeting that changes with the hour, the visitor's own time, the hour difference and whether the owner is probably asleep, busy or free. A slider lets visitors peek at any hour.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [frills.dev](https://frills.dev/) - Local time line in bio.
- [howsoonisnow.org](https://howsoonisnow.org/) - You stopped by from with time-of-day, weather and moon icons.

## Anatomy
- `.ik-my-local-time` - root. Settings: `data-ik-zone` (an IANA zone name), `data-ik-city`, `data-ik-name`
- `__sky` (`data-ik-phase` is `day`, `dusk` or `night`), with `__stars`, `__orb`, `__hill`
- `__body`, `__kicker`, `__clock` (`__time`, `__ampm`), `__date`, `__greet`
- `__compare` - three small readouts (`__you`, `__diff`, `__state`)
- `__peek`, `__range`, `__now` - the hour slider and the button back to real time

## Customise
| Token | Controls |
|---|---|
| `--ik-day-a`, `--ik-day-b` | day sky gradient |
| `--ik-dusk-a`, `--ik-dusk-b` | dawn and dusk sky |
| `--ik-night-a`, `--ik-night-b` | night sky |
| `--ik-text` | text colour |
| `--ik-card` | readout panels |
| `--ik-accent` | highlights |
| `--ik-font`, `--ik-clock-font` | text and clock fonts |
| `--ik-fade` | sky fade speed |

Slots: zone, city, name, and the greeting lines in the script's `GREETINGS` list.

## Behaviour
Uses the browser's `Intl.DateTimeFormat` for the zone, so no library is needed. An unknown zone falls back to the visitor's own. The clock updates every second while the tab is visible (every 15 seconds with reduced motion). Sky colours and the sun or moon position are adjusted with CSS transitions and custom properties set by the script. Nothing is stored.

## Accessibility
The time is a real `<time>` element and the greeting is a polite status, so a screen reader hears changes without constant chatter. The slider is labelled. The sky is decorative and hidden from assistive tech. Reduced motion removes fades and the star twinkle and slows updates.

## Remix ideas
- A pixel-art sprite that sleeps in a bed during night hours.
- Several friends' clocks in a row, like a long-distance family board.
- A plain text one-liner for a footer: "It is 3:12 am for me."
