# Construction sign with marker note
A swaying diamond roadworks sign reading "Beware of lingering construction", with a handwritten marker note, a days-under-construction count and hazard tape.

## What it is
The honest "under construction" notice. A yellow diamond sign on a wooden post sways gently; beside it a sticky note in blue marker apologises, and a button swaps in another excuse. A counter shows how many days the page has been unfinished.

## Seen on
[eggramen.neocities.org](https://eggramen.neocities.org/): a "beware of lingering construction" sign with a handwritten marker note. Ours is an original rebuild of the idea, with our own sign art, jokes and counter.

## Anatomy
- `.ik-construction-sign-marker-note` - root `aside`, holds the tokens and `data-ik-since`
- `__tape` - the two hazard-striped bars
- `__sign` with `__post` and `__diamond` - the post and the diamond face
- `__pic` and `__title` - the inline SVG worker and the sign text
- `__note`, `__marker` - the sticky note and its live text
- `__days` and `__btn` - the day count and the "another note" button

## Customise
| Token | Controls |
|---|---|
| `--ik-sign`, `--ik-sign-edge` | sign colours |
| `--ik-stripe-a`, `--ik-stripe-b` | hazard tape |
| `--ik-paper`, `--ik-marker` | sticky note and ink |
| `--ik-marker-font`, `--ik-title-font` | handwriting and sign lettering |
| `--ik-sway` | sway period (try 2s to 8s) |

Slots: the sign text, the list of marker notes in `script.js`, and `data-ik-since` for the counter.

## Behaviour
The script counts whole days since `data-ik-since` and cycles through the notes when the button is pressed. Nothing is stored. Reduced motion stops the sway.

## Accessibility
Real heading text on the sign (not an image), the picture is hidden from screen readers, the note updates politely, and the button has a visible focus ring.

## Remix ideas
- A rain-streaked chalkboard "closed for lunch" sign with white chalk handwriting.
- A pixel-art road barrier with a flashing amber lamp (kept slow).
- A lab-notebook sticky saying which sections are alpha, beta or fossil.
