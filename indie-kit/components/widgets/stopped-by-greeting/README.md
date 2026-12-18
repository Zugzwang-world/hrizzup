# Stopped-by greeting card
A postcard that says where and when the visitor stopped by, with day-part, weather and moon-phase icons drawn from their own clock.

## What it is
"You stopped by from near Lisbon on a golden Friday evening." The card reads the visitor's clock and time zone, draws a sun, dawn or moon for the time of day, a moon in the real current phase, and a weather tile the visitor can tap through (clear, cloudy, rainy, snowy, windy), since a static page cannot know the real weather.

## Seen on
- [howsoonisnow.org](https://howsoonisnow.org/): a "you stopped by from" greeting with time-of-day, weather and moon icons. Ours is an original rebuild of the idea, with our own code and art; it makes no network requests.

## Anatomy
- `.ik-stopped-by-greeting` - root; `data-ik-night` is set by the script
- `__stamp`, `__kicker`, `__line`, `__place`, `__when` - the letter text
- `__icons`, `__icon`, `__weather`, `__pic`, `__cap`, `__sub` - the three icon tiles (day, weather, moon)
- `__note` - the line under the tiles that changes with the sky

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | card and text colours |
| `--ik-edge`, `--ik-edge-alt` | airmail border and place name |
| `--ik-sky` | icon tile background |
| `--ik-script`, `--ik-body` | fonts |
| `--ik-sway-time` | icon sway speed |

Slots: the kicker text, the per-sky notes (in `script.js`) and the stamp drawing.

## Behaviour
On load the script reads the local hour (day-part, dawn/sun/moon icon, night styling), the weekday, the time zone name (shown as "near City"; a bare UTC zone keeps "somewhere lovely") and works out the moon's phase from a known new moon. The weather tile cycles five skies; the chosen sky is stored in `localStorage` (`ik:stopped-by-greeting`). Nothing is sent anywhere. The sway animation stops under reduced motion.

## Accessibility
All facts are written out as text. The icons are decorative; the weather tile is a button with a clear label. Night mode keeps contrast above 4.5:1.

## Remix ideas
- A pixel-art version with an 8-bit sunrise and moon.
- A lighthouse keeper's logbook entry instead of a postcard.
- Feed the weather tile from your own hand-set "weather where I live" note.
