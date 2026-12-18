# Circuit board ring badge
A green circuit-board badge whose gold arrow pads step through a webring.

## What it is
A webring widget dressed as a printed circuit board: traces, solder pads, mounting holes, gold edge connectors and a big letter with a hole shot through it. The left and right pads are the ring's previous and next buttons.

## Seen on
- [purplehello98.neocities.org](https://purplehello98.neocities.org/): a circuit-board badge with gold connector stripes, a bullet-hole letter and arrow pads used as ring prev and next buttons. Ours is an original rebuild of the idea, with our own art and ring.

## Anatomy
- `.ik-circuit-board-ring-badge` - root; `data-ik-sites` lists the sites
- `__cap` - captions above and below
- `__board` - the board; `__traces` is the inline SVG wiring; `__fingers` the gold edge
- `__pad--prev`, `__pad--next` - the buttons
- `__core` - holds `__letter` (with the hole), `__site` and `__count`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-board`, `--ik-board-dark`, `--ik-trace` | board and wiring |
| `--ik-gold`, `--ik-gold-dark` | pads and fingers |
| `--ik-ink`, `--ik-cap`, `--ik-hole` | text and holes |

Slots: sites in `data-ik-sites` (separated by `|`); a real ring would swap the buttons for links to each neighbour.

## Behaviour
Pads move through the list and wrap around. Nothing is stored. No animation.

## Accessibility
Pads have `aria-label`s; the arrows are decoration. The current site is announced politely.

## Remix ideas
- A ruby red board with silver contacts.
- A cassette-tape badge with spool buttons.
- A pixel cartridge with a slot for each ring member.
