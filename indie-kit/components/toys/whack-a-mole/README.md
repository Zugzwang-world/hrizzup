# Whack-a-mole
A thirty-second whack-a-mole lawn: moles pop out of nine holes, garden gnomes cost you points.

## What it is
Tap or click each mole before it ducks back down for 10 points; hit a gnome and lose 5. The clock, score and your best are shown on a painted sign. Keys 1 to 9 whack the holes in reading order.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-whack-a-mole` - root, `data-ik-seconds` sets the round length
- `__sign` with `__title` and `__stats` (`__time`, `__score`, `__best`)
- `__lawn` of nine `__hole` buttons, each with `__critter` and `__mound`; the hole's `data-kind` is mole, gnome, whacked or oops
- `__foot` with `__start` and `__msg` (live)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-grass`, `--ik-grass-dark` | lawn |
| `--ik-dirt`, `--ik-dirt-dark` | mounds and outlines |
| `--ik-mole` | mole fur |
| `--ik-nose` | reserved nose colour |
| `--ik-sign` | sign board |
| `--ik-ink` | text colour |
| `--ik-pop` | pop-up speed |

Slots: title, round length, messages in `script.js`.

## Behaviour
Critters appear at random in empty holes and vanish after about a second; the pace picks up for the last third of the round. The clock pauses while the tab is hidden. Best score saved as `ik:whack-a-mole`. Reduced motion removes the sliding; critters just appear and disappear.

## Accessibility
Holes are buttons whose labels change with their contents and can be activated with Enter or Space, or number keys. Messages use a live region. The timer is plain text.

## Remix ideas
- A haunted graveyard where ghosts pop up from tombstones.
- Space-station version with aliens in crater holes and a laser cursor.
- Kitchen counter with toast popping from slots.
