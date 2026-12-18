# Conveyor steps
A belt of items that moves along one slot at a time in crisp discrete steps, for parcels, ticker words or badge rows.

## What it is
A stepping marquee. The list holds its items twice and slides left by exactly half its width, using `steps()` timing so it jumps slot by slot like a factory belt, then loops without a seam. Each slot is a fraction of the width of the box that holds the belt, so it scales from a phone to a monitor. The demo runs three belts: pixel parcels, a reversed line of greeting tags and a row of 88-by-31-style badges.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- wrapper (yours) - needs `overflow: hidden` and `container-type: inline-size`
- `.ik-conveyor-steps` - the list; `display: flex`, animates `translateX`
- children - one per slot, each as wide as the wrapper divided by `--ik-steps`
- second copy of the children - same items again, `aria-hidden="true"`, links given `tabindex="-1"`
- `.ik-conveyor-steps--reverse` - runs the other way

The number of items in one copy must equal `--ik-steps`.

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 2s to 20s | time for one full set to pass |
| `--ik-delay` | 0s to 3s | extra start offset |
| `--ik-steps` | 3 to 8 | items per copy, which is also jumps per cycle and items visible at once |
| `--ik-ease` | `steps(var(--ik-steps), end)`, `linear` | jumpy belt by default; `linear` makes a smooth ticker |

Slots: the items and their art; the wrapper's height.

## Behaviour
CSS only. The belt translates by `-50%` over each cycle and repeats. The demo script wires the E-STOP switch to `data-ik-paused`. Nothing is stored. With reduced motion the belt stands still, showing the first set of items.

## Accessibility
Only the first copy of the items is exposed to assistive tech; the repeat is `aria-hidden` and not focusable. Real links stay real links, though a moving link is harder to hit, hence the stop switch. The motion is a jump every second or so and never flashes.

## Remix ideas
- A tiny shop shelf of "now selling" stickers stepping along a cottagecore page header.
- A news ticker of one-line updates stepping in a terminal-green strip.
- A parade of webring buttons for a friends page, reversed on alternate rows.
