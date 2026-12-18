# Adopt a puppy kennel
A little kennel where you pick one of four drawn puppies, name it, then feed, pet and walk it.

## What it is
A virtual-pet toy with an adoption step: browse the pens, choose a pup, sign the paperwork by naming it, and look after it. Tummy and joy drain slowly, so the pup wants attention. Everything is inline SVG and CSS.

## Seen on
[ginacities.com](https://ginacities.com/): its "my pet doggy" section lets visitors adopt a dog in a small game. Ours is an original rebuild of the idea, with our own art and code.

## Anatomy
- `.ik-adopt-a-puppy-kennel` - root and tokens
- `__sign`, `__title`, `__tag` - the wooden sign
- `__pens`, `__pen`, `__pup` - the four puppy pens (buttons); `__pen-name`, `__pen-trait`
- `__form`, `__input` - the naming form
- `__yard`, `__dog`, `__panel` - the adopted pet and its controls; `__bar` meters, `__actions` buttons
- `__msg` - the live message strip

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-wood`, `--ik-wood-dark` | sign, borders, shadows |
| `--ik-paper`, `--ik-ink` | panel and text colours |
| `--ik-accent`, `--ik-accent-ink` | buttons |
| `--ik-bar-bg`, `--ik-bar-fill` | meters and message strip |
| `--ik-pen-bg` | pen background |

Slots: kennel name, tagline, each pen's `data-name`, `data-coat`, `data-patch` (ear and spot colour) and `data-trait`, and `data-ik-tick` (milliseconds between hunger ticks).

## Behaviour
Choosing a pup opens the naming form. Adopting stores the pet in `localStorage` under `ik:adopt-a-puppy-kennel` and starts a slow timer (paused while the tab is hidden) that lowers tummy and joy. Feed, Pet and Walk raise them; the face and tail change with mood. "Back to kennel" releases the pet and clears the save.

## Accessibility
All controls are buttons or form fields with visible focus. Status messages use a polite live region. Meters carry labels. Reduced motion removes the bob and wag.

## Remix ideas
- A night-time kennel with lantern light and glow-in-the-dark collars.
- Swap the puppies for kittens or ducklings by changing the drawing function and colours.
- A pixel-art version with a green LCD palette and chunky blocky bars.
