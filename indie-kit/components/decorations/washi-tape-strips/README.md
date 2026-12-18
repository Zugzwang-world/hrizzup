# Washi tape strips
Patterned torn-edge tape strips holding scrapbook notes to a page; poke a strip to peel it off.

## What it is
Five tape patterns (stripes, dots, checks, zigzag, hearts) drawn only with CSS gradients, stuck over the corners of paper notes. Each strip is a button: peel it and it curls away; peel every strip on a note and the note slumps loose.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [fairygore.neocities.org](https://fairygore.neocities.org/) - 'Pockets' section collages washi tape, a drawing, stamps and stickers.
- [frammyjammy.com](https://frammyjammy.com/settings) - Tape-strip image divides sections.

## Anatomy
- `.ik-washi-tape-strips` - root, holds tokens
- `__title`, `__hint` - heading and instruction line
- `__board` - grid of notes
- `__note` (`--a` to `--f`) - one paper note with its own tilt
- `__doodle` - a small inline SVG sketch on a note (the goose, the pressed leaf)
- `__strip` - the tape button; pattern modifiers `--stripes`, `--dots`, `--check`, `--zigzag`, `--hearts`; position modifiers `--left`, `--right`
- `__reset` - sticks everything back

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-board`, `--ik-paper`, `--ik-ink` | page, paper and ink colours |
| `--ik-tape-a` to `--ik-tape-d` | the four tape colours |
| `--ik-peel-time` | length of the peel animation |

Slots: title, hint, note text, and which pattern modifier each strip wears. To use tape without notes, copy a `__strip` and make it a plain `span` (remove the script).

## Behaviour
The script toggles `aria-pressed` on a strip, which CSS turns into a peel. When every strip of a note is peeled the note gets `is-loose`. Nothing is stored. Reduced motion removes the transitions.

## Accessibility
Strips are real buttons with descriptive labels and a visible focus ring. State is exposed with `aria-pressed`. Nothing flashes.

## Remix ideas
- Holographic foil tape with a slow shimmering gradient for a cyber diary.
- Black-and-white film-strip tape for a photo journal.
- Masking tape with handwritten labels as slots for a recipe card wall.
