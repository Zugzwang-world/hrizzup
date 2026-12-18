# Days without incident board
A hazard-striped workshop sign with flip digits counting days without a silly mishap.

## What it is
A joke status sign. Set what the mishap is, bump the days, or reset after an oops. It keeps a best-run record.

## Seen on
[braigwen.neocities.org](https://braigwen.neocities.org/): a small picture of a sign saying a number of days without an accident. Ours is an original rebuild of the idea, made interactive.

## Anatomy
- `.ik-days-without-incident-board` root, `__stripe` top and bottom
- `__head`, `__digits` / `__digit`, `__unit`, `__what`, `__record`, `__best`
- `__buttons`: `__add`, `__oops`

## Customise
| Token | Meaning |
|---|---|
| `--ik-font`, `--ik-body-font` | fonts |
| `--ik-board`, `--ik-ink` | sign face and text |
| `--ik-stripe-a`, `--ik-stripe-b` | hazard stripes |
| `--ik-tile`, `--ik-tile-ink` | digit tiles |
| `--ik-alert` | highlight and reset button |
| `--ik-width` | sign width |

Slots: `data-ik-days`, `data-ik-what`, heading, record line.

## Behaviour
Add increases the days (max 99); oops sets 0. Days and best are saved in `localStorage` (`ik:days-without-incident-board`). New digits flip in; reduced motion skips that.

## Accessibility
The digits are one labelled image with the count in words; buttons are real buttons with focus rings.

## Remix ideas
- A kitchen chalkboard with chalk digits.
- A pixel arcade "days since last high score".
- A cottagecore embroidered banner counting days since the cat knocked something over.
