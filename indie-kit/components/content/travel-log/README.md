# Travel log
Illustrated trip map with a dotted route and numbered pins that open postcard-style diary entries.

## What it is
A trip diary for a personal site: a hand-drawn map of an invented coastline with a dotted rail route, four pins, and a postcard that shows the entry for the chosen stop.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-travel-log` - root and tokens
- `__head`, `__title`, `__sub` - heading
- `__map`, `__svg`, `__route` - the inline SVG map
- `__pins` / `__pin` - map pins, placed by the script from `data-pos`
- `__stops` / `__stop` - the list buttons
- `__card` with `__stamp`, `__place`, `__when`, `__text`, `__rating` - the postcard
- `template.__data` - the stops' content (one `div` per stop)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand-font` | fonts |
| `--ik-paper`, `--ik-ink`, `--ik-line` | page, text, outlines |
| `--ik-pin`, `--ik-pin-active` | pin colours |
| `--ik-card`, `--ik-stamp` | postcard and stamp |
| `--ik-sea` | map sea colour |

Slots: each stop in the `<template>` takes `data-place`, `data-when`, `data-pos` (percent x,y over the map), `data-rating` and the diary text. Keep the same number of pin and stop buttons.

## Behaviour
Clicking a pin or a stop shows its entry on the postcard and remembers the last stop under `ik:travel-log`. A short slide-in plays unless reduced motion is on.

## Accessibility
All controls are buttons with names; the postcard is a polite live region. The map itself is decorative (`aria-hidden`) because every stop is also in the list.

## Remix ideas
- A pixel-art overworld map where the route is a footpath between towns.
- A vaporwave road trip with a neon grid map and a sunset card.
- A star-chart "voyage log" for a made-up spaceship, pins as planets.
