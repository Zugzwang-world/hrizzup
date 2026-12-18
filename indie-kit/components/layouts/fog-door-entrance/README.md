# Fog door entrance
A moody entrance page: drifting fog, spinning action lines, a bold notice about motion, colour and screen size, and a wooden door that swings open to enter.

## What it is
A splash page whose way in is a picture of a door, drawn in CSS. Before you open it, a loud boxed notice says what the site does (moves by itself, uses bright colours, wants a bigger screen). Clicking the door swings it open and reveals a short list of "rooms".

## Seen on
- [kelprot.neocities.org](https://kelprot.neocities.org/): an entry page of fog and speed lines with a door image as the way in and a notice about autoplay, bright colours and screen size.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-fog-door-entrance` - root, holds tokens and `data-ik-state` (`closed` or `open`)
- `__lines`, `__fog--a`, `__fog--b` - the background motion layers
- `__splash` - title, `__notice`, `__calm` checkbox, `__door`
- `__door` with `__light`, `__leaf`, `__panel`, `__knob` - the door button
- `__inside` - what appears after entering (`__inside-title`, links, `__back`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | serif and monospace fonts |
| `--ik-bg`, `--ik-fog`, `--ik-text` | background, fog and text colours |
| `--ik-accent`, `--ik-hot` | the two loud colours |
| `--ik-wood`, `--ik-wood-dark`, `--ik-glow` | door and the light behind it |
| `--ik-open-time` | door swing duration |

Slots: kicker, title, notice list items, the room links.

## Behaviour
Clicking the door sets `data-ik-state="open"`, waits for the swing, then swaps the splash for the inside panel and focuses its heading. "Back outside" reverses it. The calm-mode choice is stored in `localStorage` under `ik:fog-door-entrance:calm`. With reduced motion, calm mode starts on and the door opens instantly.

## Accessibility
The door is a button with an accessible name; the decorative layers are `aria-hidden`. The calm checkbox lets anyone stop motion. Focus is visible and moves into the new content.

## Remix ideas
- A lighthouse door at dusk with a sweeping beam instead of fog.
- A pastel bedroom door with stickers and a "knock first" note.
- A green-screen terminal vault door with a keypad notice.
