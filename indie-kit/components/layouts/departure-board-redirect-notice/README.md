# Departure board redirect notice
A moved-site page styled as a station departure board: live and archive-mirror links, split-flap letters and a 10-second countdown to redirect.

## What it is
The "we moved" page for a site that has a new address and an archive of the old one. Two boards rows name the destinations, a flip-clock counts ten seconds, and the visitor is sent along automatically unless they hold the train.

## Seen on
Inspired by [koinuko.neocities.org](https://koinuko.neocities.org/), a moved-site page with links to the live domain and an archive mirror plus an automatic ten second redirect. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-departure-board-redirect-notice` - root, the whole page shell; settings in `data-ik-seconds` and `data-ik-redirect`
- `__header` - station sign (`__station`, `__sign`)
- `__board` - `__heading`, two `__row`s (`__gate`, `__flap`, `__tag`), `__clock` with `__digits`, `__status`, `__actions`
- `__notes` - the written notice; `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-wall-line` | tiled wall |
| `--ik-board`, `--ik-cell` | board and flap backgrounds |
| `--ik-flap-text`, `--ik-flap-text-2` | amber and white letters |
| `--ik-sign`, `--ik-sign-text` | the station sign |
| `--ik-accent` | gate badges and the main button |
| `--ik-flip-time` | flap flip, 0.1s to 0.8s |

Slots: set `data-ik-flap` text for each address, `data-ik-seconds` for the wait, and `data-ik-redirect` to the real new address (and the same address in the first link's `href`). Left empty, the demo never leaves the page.

## Behaviour
Counts down once a second (paused while the tab is hidden or the train is held). At zero it sets the tag to DEPARTED and, when `data-ik-redirect` is set, calls `location.assign`. In the demo it just says so and offers "Run it again". Nothing is stored. Under reduced motion the flaps change without flipping.

## Accessibility
Addresses are repeated as screen-reader text because the flap letters are decorative. The countdown is spoken through a polite status line. Visitors can stop the redirect with a real button, and the links work without script.

## Remix ideas
- A ferry timetable in chalk on a blackboard instead of a station board.
- A cinema marquee with bulbs that chase while the countdown runs.
- A bus-stop LED sign in orange dots.
