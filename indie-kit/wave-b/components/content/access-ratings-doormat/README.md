# Accessibility ratings doormat
A woven coir doormat with a pinned label that rates a site's colour, flashing, keyboard, screen-reader and sound access before you enter.

## What it is
A content-note box for the front of a personal site, dressed as a doormat: coir weave, a dark binding, fringe on both ends and a stencilled heading. A cream label on the mat lists honest self-ratings with diamond pips and a short note for each, so visitors know what they are walking into before they click enter. The site and its webmaster (the Lantern Attic) are invented.

## Seen on
- [heart143.neocities.org](https://heart143.neocities.org): an entrance page that rates its own design intensity, keyboard support, screen-reader testing and JavaScript use before visitors go in.

## Anatomy
- `.ik-access-ratings-doormat`: the whole piece, with the fringe on its top and bottom edges.
- `__mat`: the woven mat with binding and dashed stitch line.
- `__title`: the stencilled heading.
- `__label`: the tilted cream card holding the ratings.
- `__intro`, `__verdict`, `__small`: the lines above and below the list.
- `__list` and `__row`: one row per rating, with `__name`, `__pips` (diamonds, `i.is-on` for filled), `__sr` (spoken score) and `__note`.

## Customise
| Token | What it sets |
|---|---|
| `--ik-coir` | mat weave base colour |
| `--ik-coir-dark` | fringe colour |
| `--ik-binding` | binding, label border and pip outlines |
| `--ik-label` | label card colour |
| `--ik-ink` | label text colour |
| `--ik-pip-on` | filled rating pip |
| `--ik-pip-off` | empty pip and row dividers |
| `--ik-stencil` | heading colour |
| `--ik-font-head` | heading font |
| `--ik-font-body` | label font |
| `--ik-mat-width` | widest the mat grows |

Slots: the heading, the intro line, each rating row (name, how many `is-on` pips, the matching spoken score, the note), the content verdict and the small print.

## Behaviour
No script and no motion. The label sits at a slight tilt; with reduced motion it straightens.

## Accessibility
The ratings are a plain list under a real heading. The pips are hidden from screen readers and each row carries a visually hidden score ("3 out of 5"), so nothing depends on seeing the diamonds. All text sits on the solid label card for contrast; the heading is large, dark text on the light weave.

## Remix ideas
- "Make it a spaceship airlock panel: brushed steel, hazard stripes instead of fringe, and pips as little status LEDs."
- "Restyle as a hand-stitched welcome sampler: linen weave, cross-stitch hearts as pips and a curly serif heading."
- "Turn it into a ticket-booth sign with striped awning edges, a chalkboard label and chalk-drawn star pips."
