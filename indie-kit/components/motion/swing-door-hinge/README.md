# Swing door hinge
A hinged door or flap that swings open and shut in 3D on any element, hinged on the left or the top edge.

## What it is
A looping 3D swing. The element opens on its hinge, holds, then closes again, which shows whatever is behind it. The default hinge is the left edge (a door); `--flap` hinges the top edge (a lid or a calendar flap). The demo has a painted cupboard door over a shelf, a lift-up flap over a hidden recipe and a button that swings ajar.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-swing-door-hinge` - the swinging element; `transform` only, with its own `perspective()` so no wrapper is needed
- `.ik-swing-door-hinge--flap` - hinges on the top edge and tips up with `rotateX`
- `--ik-i` - number in the markup that offsets one door's loop from the next
- `[data-ik-paused]` - set by the demo's switch; the door goes back to shut and stays there

Put the thing that is revealed in a sibling behind the door, and let the door sit over it with `position: absolute`. The back face is hidden, so a door vanishes if it passes 90 degrees: keep `--ik-angle` under that.

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 3s to 12s | one full open-and-shut cycle |
| `--ik-delay` | 0s to 4s | extra start offset |
| `--ik-ease` | `ease-in-out`, `cubic-bezier()` | easing of the swing |
| `--ik-angle` | 20deg to 85deg (negative swings the other way on a door) | how far it opens |
| `--ik-distance` | 400px to 1400px | perspective: smaller is more dramatic |

Slots: door contents, the thing behind, and the hinge variant.

## Behaviour
CSS keyframes: closed, open, hold, closed. The demo script only wires the switch to `data-ik-paused`. Nothing is stored. With reduced motion nothing swings or fades: every door simply stays shut, at rest and fully readable.

## Accessibility
Content behind a door is always in the page, so screen readers can read it. A link on a swinging door is hard to hit, so offer the pause switch or only swing decorative panels. Nothing flashes.

## Remix ideas
- An advent-calendar page where each numbered door swings open with its own `--ik-i`.
- A haunted wardrobe with dark wood and a creaky, slower `--ik-duration`.
- A mailbox flap on a contact page that lifts to show an email address.
