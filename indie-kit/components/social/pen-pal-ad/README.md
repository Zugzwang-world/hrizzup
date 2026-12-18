# Pen pal ad
A newspaper-classified style pen pal wanted ad with interest chips that score your match, and a form to write the first line.

## What it is
A "looking for friends" card laid out like a newspaper classified. Visitors tick the interests they share, the card scores the match with little red stamps, and they can write the first line of a first letter.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pen-pal-ad` - root; `data-ik-theirs` lists the author's interest values
- `__kicker`, `__title`, `__copy`, `__stamp`
- `__interests` fieldset with `__chip` labels (checkbox plus span)
- `__match`: `__meter` (five cells, `__lit` when matched) and `__verdict`
- `__btn`, `__form`, `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | typewriter and headline fonts |
| `--ik-paper`, `--ik-ink` | newsprint and ink |
| `--ik-accent` | match stamps and button shadow |
| `--ik-airmail-blue` | stamp and focus ring |
| `--ik-chip-on`, `--ik-chip-on-text` | selected chips |
| `--ik-stamp-time` | stamp animation |

Slots: the ad copy, `data-ik-theirs`, the chips (value must match `data-ik-theirs` to count) and the name.

## Behaviour
Ticking chips counts shared interests, lights that many stamps and swaps the verdict line. "Write to Juniper" opens a small form; sealing it shows a thank-you line. Nothing is stored or sent; wire the form to your own mailbox or form service. Reduced motion removes the stamp animation.

## Accessibility
Chips are real checkboxes in a labelled fieldset, with visible focus on the pill. The verdict is a live region, and the meter is decorative. The airmail stamp is hidden from assistive tech.

## Remix ideas
- A neon bulletin-board card in a cafe window.
- A kawaii sticker-sheet version with heart matches.
- A dark terminal personals listing with `[MATCH 3/5]` output.
