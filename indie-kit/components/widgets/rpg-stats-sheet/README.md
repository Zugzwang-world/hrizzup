# RPG stats sheet
A parchment character sheet with a point-buy stat grid and three derived vital bars.

## What it is
A fantasy character card: portrait, name, calling, six stats drawn as pip meters you raise with a pool of points, and Hearth, Wonder and Swiftness bars that follow the stats. Choosing a different calling changes the base numbers.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-rpg-stats-sheet` - root; `data-ik-points` sets the pool size
- `__head` - `__portrait` (CSS-drawn face and hat), `__id` (`__name`, `__sub`, `__class` select, `__motto`), `__pool`
- `__stats` - `__stat` rows with `__abbr`, `__meter` of `__pip`, `__ctl` (`__btn`, `__val`)
- `__vitals` - `__vital--hp/mp/sp` with `__vlabel` and `__vbar`/`__vfill`
- `__foot` - `__reset` and a message

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and title fonts |
| `--ik-parchment`, `--ik-parchment-dark` | paper |
| `--ik-ink`, `--ik-ink-soft` | text and lines |
| `--ik-red` | name, bonus pips, accents |
| `--ik-hp`, `--ik-mp`, `--ik-sp` | the three vital bars |
| `--ik-stat` | base stat pips |

Slots: name, motto, calling options, and the `STATS` and `CLASSES` tables in script.js.

## Behaviour
Plus and minus move points between the pool and a stat (max 10, never below the calling's base). Vitals are computed from stats and animate when they change. Choice and spent points are saved under `ik:rpg-stats-sheet`. Reduced motion removes bar easing.

## Accessibility
Buttons name the stat they change and disable at their limits; the pool count is a polite live region; the select is native. The pip meters are decorative, the number beside them carries the value.

## Remix ideas
- A sci-fi ship-crew sheet in cyan on black.
- A pet-stats sheet for a tamagotchi-style virtual creature.
- A band-member trading card with guitar, hair and attitude stats.
