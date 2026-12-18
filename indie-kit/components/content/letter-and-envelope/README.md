# Letter and envelope
An airmail-striped envelope whose flap opens and whose handwritten letter slides out to be read.

## What it is
A small piece of theatre for a message: a "note from the webmaster", a pen-pal letter, a birthday message. The visitor opens the envelope, then unfolds the letter.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-letter-and-envelope` - root with tokens (`--open` and `--reading` modifiers are set by the script)
- `__scene` - the stage that gives the letter room to rise
- `__envelope` containing `__back` (striped rim and inside), `__letter` (the paper, ending in a `__ps`), `__front` (the pocket, with `__label`, `__address`, `__stamp` and `__postmark`), `__flap` and `__seal` (the wax blob that fades as the flap opens)
- `__controls` with two `__btn` buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting stack |
| `--ik-paper`, `--ik-ink` | letter paper and ink |
| `--ik-envelope`, `--ik-envelope-dark` | envelope front and inside |
| `--ik-stripe-a`, `--ik-stripe-b` | airmail border stripes |
| `--ik-postmark` | postmark ink |
| `--ik-seal` | wax seal on the flap |
| `--ik-open-time` | speed of the flap and slide |

Slots: the letter's paragraphs, address lines, the stamp SVG, the postmark's town and date, the air mail label and the seal's initial.

## Behaviour
Three states: closed, open (flap turned back, letter risen halfway) and reading (letter lifted over the pocket). The first button opens or closes, the second toggles reading, clicking the letter reads it, and Escape folds everything back. Nothing is stored. Reduced motion removes the transitions, including the seal fade.

## Accessibility
The letter text stays in the document at all times. The open button carries `aria-expanded`; both are real buttons with visible focus rings. Text is dark blue on cream.

## Remix ideas
- A black wax-sealed gothic invitation on charcoal paper.
- A pastel kawaii envelope with a heart sticker and rounded flap.
- A typewriter telegram in a buff envelope with a window.
