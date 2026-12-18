# About me (lowercase greeting)
A casual lowercase 'you have ended up in the realm of' greeting beside a drawn pond creature, short facts and a poke button.

## What it is
An about-me card that talks the way people type to friends: no capitals, a bit of mystery, small jokes. A round drawn creature sits on a pond, its eyes follow your pointer, and poking it changes the greeting.

## Seen on
- [sneekrealm.neocities.org](https://sneekrealm.neocities.org/): an informal all-lowercase greeting telling visitors they have ended up in the owner's own realm. Ours is an original rebuild of the idea, with our own words and art.

## Anatomy
- `.ik-about-me-lowercase-greeting` - root and tokens
- `__pond` and `__critter` - the drawn creature (inline SVG) and its `__pupil` eyes
- `__greet` - the big lowercase greeting (live region)
- `__me` - one-line intro
- `__facts` - label and value rows
- `__poke` and `__link` - buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg` | card colour |
| `--ik-ink` | text colour |
| `--ik-accent` | poke button and fact labels |
| `--ik-pond` | circle behind the creature |
| `--ik-border` | outlines and greeting colour |
| `--ik-chip` | fact rows and link buttons |
| `--ik-greet-size` | greeting size |

Slots: the pipe-separated greeting lines in `data-ik-lines`, intro text, fact rows, links.

## Behaviour
Each press of the poke button moves to the next greeting line and makes the creature hop. The eyes follow the pointer within the card. Nothing is stored. With reduced motion the hop and eye-following are off, but the greeting still changes.

## Accessibility
The poke button is a real button; the greeting is announced politely when it changes. The drawing has a text label. Contrast is high on the paper colour.

## Remix ideas
- A night-sky version where the creature is a moth and the greeting glows.
- A bedroom-wall version with the facts written on torn sticky notes.
- A desktop-pet version where the creature sits in the corner and the card is a speech bubble.
