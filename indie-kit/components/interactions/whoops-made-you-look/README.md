# Whoops trapdoor: made you look
A "Whoops" section at the bottom of the page: a trapdoor stencilled DO NOT OPEN. Opening it reveals a pair of watching eyes and a sign saying "Made you look, lol." Nothing else happens.
 
## What it is
The oldest joke on the web, built carefully. A small footer section named Whoops holds a heavy plank door with a ring handle. Open it and the hole holds two eyes that follow your pointer and a sign that gives the punchline. The caption underneath gets more concerned the more often you come back, and the tally in the footer counts your looks against the number of things that happened (zero).

## Seen on
- [use.iframe.chat](https://use.iframe.chat/): a Whoops section that reads "Made you look, lol" where nothing happens. Ours is an original rebuild of the idea, with our own trapdoor, eyes and copy.

## Anatomy
- `.ik-whoops-made-you-look` - root and tokens
- `__boring` - the ordinary footer links around it
- `__tab` - the "Whoops" section label
- `__floor` - the attic boards that hold everything
- `__hole` with `__eyes`, `__eye`, `__pupil`, `__sign`, `__aside` - what is underneath
- `__door` with `__plank`, `__stencil`, `__ring` - the button that opens
- `__knot` - a knot hole on the door where two blinking eyes already peek out at rest (no blink with reduced motion)
- `__note` - a pinned note from "the mgmt" insisting it is just a cupboard
- `__tally` with `__n` - the live count

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-stencil` | body and stencil fonts |
| `--ik-floor`, `--ik-floor-dark` | floor board colours |
| `--ik-door`, `--ik-door-dark` | the trapdoor |
| `--ik-hole` | darkness underneath |
| `--ik-ink`, `--ik-warn` | text and warning colours |
| `--ik-sign` | the punchline sign |
| `--ik-swing` | how long the door takes to swing |

Slots: the punchline, the `asides` list in `script.js`, the stencil words.

## Behaviour
The door button toggles open and closed. Each opening counts as a look, saved in `localStorage` under `ik:whoops-made-you-look`, and updates the caption from a short list. While open, the eyes track the pointer. With reduced motion the door snaps open and the eyes stay still.

## Accessibility
The door is a real button with `aria-expanded`; the hole is a polite live region so the punchline is read out; the tally is a status line. The decorative eyes are hidden from screen readers. Focus ring is visible.

## Remix ideas
- A cardboard box labelled "Free kittens" that opens on a rubber duck.
- A dusty fridge door in a kitchen scene that opens to an empty shelf and a note.
- A tiny wooden hatch in a pixel-art cave that reveals a single unhelpful NPC.
