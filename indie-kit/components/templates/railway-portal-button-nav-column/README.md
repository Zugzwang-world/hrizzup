# Railway portal with icon nav and train dividers
A narrow old-web portal themed on a little railway junction.

## What it is
One cream column between green rails: a station sign, a vertical nav where every link has a small drawn icon, a seven-segment LED visitor counter, little trains that roll between sections, a column of 88x31-style neighbour buttons and a visitors' book link.

## Seen on
[onio.club](https://onio.club) - borrows its structure and mood (header image, icon-and-label nav, counter, animated train dividers, button column, guestbook link). Ours is an original rebuild.

## Anatomy
1. `__header` - station sign and tagline
2. `__train` - animated divider (`new:train-gif-dividers`), repeated
3. `__nav` - icon and label links (`icon-button-nav`)
4. `__counter` - LED digits (`hit-counter-led`) and a whistle button
5. `__neighbours` / `__buttons` - button column (`button-wall-88x31`)
6. `__guestbook` - visitors' book link (`guestbook-classic`)
7. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface`, `--ik-text` | paper, nav box, text |
| `--ik-accent`, `--ik-accent-2`, `--ik-border` | rust, signal yellow, green outline |
| `--ik-led-bg`, `--ik-led` | counter housing and lit segments |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-speed` | train crossing time |

Slots: nav links, button text, counter start (`data-ik-start`, `data-ik-digits`).

## Behaviour
The counter adds one per visit and remembers it in `localStorage` (`ik:railway-portal-button-nav-column:count`). The whistle button makes a short synthesized horn, only after a click. Trains loop with CSS; under reduced motion they stand still.

## Accessibility
Spoken counter, decorative icons, visible focus, labelled buttons.

## Remix ideas
- Make it a tram, ferry or space-elevator portal.
- Dark night-service palette with amber LEDs.
- Replace the buttons with a timetable table.
