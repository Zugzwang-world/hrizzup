# Whack-a-mole
A thirty-second fairground booth with nine lawn holes: whack the moles, spare Gerald the gnome, beat your best on the LED strip.

## What it is
A painted red game booth with a bulb-ringed marquee, an amber LED score strip and a mowed lawn of nine holes. Moles pop up for about a second; bonk one for 10 points. Every so often Gerald, the garden gnome, pops up instead, and bopping him costs 5. Between rounds two moles doze at the top of their holes so the booth never looks empty. Keys 1 to 9 whack the holes in reading order.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-whack-a-mole` - the booth (root); `data-ik-seconds` sets the round length
- `__sign` - marquee with `__title` and `__rules`; its `::before` draws the bulb rows
- `__stats` - LED strip with `__time`, `__score`, `__best`
- `__lawn` - nine `__hole` buttons, each holding `__critter` (with `__face`: nose and teeth) and `__mound`
- a hole's `data-kind` is `mole`, `gnome`, `whacked`, `oops` or `peek` (sleeping, between rounds)
- `__foot` - `__start` button and `__msg` live message card

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body text |
| `--ik-sign-font` | marquee, button and hit labels |
| `--ik-cabinet`, `--ik-cabinet-dark` | booth paint, gnome hat, every outline |
| `--ik-marquee`, `--ik-bulb` | sign, start button, bulbs, message card |
| `--ik-led` | score strip |
| `--ik-grass`, `--ik-grass-dark` | lawn stripes and tufts |
| `--ik-dirt` | mounds |
| `--ik-mole`, `--ik-nose` | mole fur and nose |
| `--ik-ink` | text |
| `--ik-pop` | pop-up speed |

Slots: title, rules line, round length, the start message and the three end-of-round verdicts in `script.js`.

## Behaviour
Critters appear at random in empty holes and duck back after 0.65 to 1.25 seconds; for the last third of the round they come faster and stay shorter. The clock pauses while the tab is hidden. Clicking a sleeping mole between rounds only gets you shushed. The best score is saved as `ik:whack-a-mole`. Reduced motion stops the marquee bulb chase and removes the slide, so critters just appear and disappear.

## Accessibility
Holes are real buttons whose labels change with their contents (empty, mole popping up, garden gnome, a mole asleep) and can be pressed with Enter or Space, or with the number keys. Messages and the final verdict use a live region. The timer is plain text.

## Remix ideas
- A haunted graveyard booth: ghosts rise from tombstones and the gnome becomes a lost trick-or-treater.
- A space-station version with aliens in moon craters, a chrome cabinet and a green LED strip.
- A kitchen counter where toast pops from a four-slot toaster and burnt slices cost points.
