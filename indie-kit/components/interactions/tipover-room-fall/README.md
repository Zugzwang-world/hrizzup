# Tip-over room (object fall)
A cosy room of eight drawn objects that wobble and tip over one by one when you step in, each with its own fall and an oops face; tap one to stand it up.

## What it is
An entrance gag: the page is a room, and when you walk in the furniture and gadgets lose their footing in turn. Each object falls with its own weight and timing, swaps to an "oops" face (static on the TV, a blue error on the computer, a cracked tablet) and lands in a pile under a big OOPS sticker. You can stand things back up one at a time or all at once.

## Seen on
[bridget.party](https://bridget.party/roomfall) has a room of objects with fall animations and an oops state, as if the site tips over on entering. Ours is an original rebuild of the idea, with our own objects and art.

## Anatomy
- `.ik-tipover-room-fall` - root, a 3:2 room
- `__room` - holds the set dressing: `__window`, `__poster`, `__shelf`, `__desk`, `__stand`, `__floor`
- `__obj` - one object (a toggle button holding an SVG); modifiers `--piano`, `--boat`, `--player`, `--pc`, `--tablet`, `--chair`, `--tv`, `--console`; `--down` is the fallen state
- `__ok-art` and `__oops-art` - the two faces inside each SVG
- `__sign` - the OOPS sticker; `__bar`, `__msg`, `__go` - the note and the main button

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-wall-stripe` | wallpaper |
| `--ik-floor`, `--ik-floor-line` | floor boards |
| `--ik-wood`, `--ik-ink` | furniture and outlines |
| `--ik-sign`, `--ik-accent` | sticker, button, curtains |
| `--ik-fall` | fall time for any object without its own |
| `--ik-font`, `--ik-body-font` | fonts |

Slots: add an object by adding a button with a modifier and giving its upright and `--down` positions (`left`, `top`, `rotate`) in the CSS. `data-ik-start="down"` (used in the demo) begins already tipped over; `data-ik-auto="1"` tips the room over a moment after load; with neither it waits for the button.

## Behaviour
On load (if `data-ik-auto="1"`) the room shakes for half a second, then every object gets `--down` and its own transition runs. The button toggles between all down and all up. Clicking one object toggles only that one. Nothing is stored. With reduced motion there is no wobble and objects switch instantly.

## Accessibility
Objects are real buttons with `aria-pressed`, a visible dashed focus ring, and a polite status line. The shake is under half a second and small. Reduced motion removes all movement.

## Remix ideas
- A kitchen where the cutlery, a toaster and a kettle slide off the counter.
- A night-time room that goes dark and glows when things hit the floor.
- Make the pile explode into confetti once everything has landed.
