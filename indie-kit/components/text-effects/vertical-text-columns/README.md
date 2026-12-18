# Vertical text columns
Poems set in vertical right-to-left columns with writing-mode, on a scroll of washi paper, with a switch back to horizontal text.

## What it is
CSS `writing-mode: vertical-rl` turns each section into a tall column that reads top to bottom, with columns stacking from the right. One column uses `text-orientation: upright` so its capitals stand up instead of lying on their side.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [mism4tchedsocks.neocities.org](https://mism4tchedsocks.neocities.org/) - Window label stacked letter by letter vertically.

## Anatomy
- `.ik-vertical-text-columns` - root and tokens
- `__scroll` - the paper, a right-to-left flex row (a fixed-height frame)
- `__title`, `__col`, `__h`, `__col--upright` - the title column, poem columns, headings and the upright column
- `__seal` - a decorative red stamp
- `__bar`, `__flip`, `__tip` - the direction switch and its note
- `--horizontal` modifier - added by the script for the left-to-right layout

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | serif font |
| `--ik-paper`, `--ik-ink` | paper and text |
| `--ik-accent` | headings and seal |
| `--ik-rule` | divider lines between columns |
| `--ik-col-gap` | gap between columns |
| `--ik-size` | text size |

Slots: the poem text, headings, the seal character and the labels. Add columns by copying a `__col` section; they stack to the left.

## Behaviour
The script only flips the `--horizontal` class when you press the button and stores the choice under `ik:vertical-text-columns`. Everything else is CSS. No animation.

## Accessibility
The DOM order is the reading order. The toggle is a button with `aria-pressed`. Rotated Latin text is harder to read, so the horizontal switch is always available. On very narrow screens the scroll becomes pannable inside its own box rather than making the page scroll sideways.

## Remix ideas
- A haiku shrine in indigo and gold with each column fading in like brush strokes.
- A vertical shop-sign sidebar with menu items in upright capitals and a paper lantern.
- A funeral-programme style memorial page in black and cream.
