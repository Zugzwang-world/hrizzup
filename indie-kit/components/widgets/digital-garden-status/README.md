# Digital garden status
A list of notes tagged seedling, budding or evergreen, with growth filters and a tap-to-grow tag.

## What it is
The "digital garden" way of publishing unfinished thoughts: every note wears a growth stage instead of a date. This one is also a toy: press a note's tag and it grows to the next stage. Filter pills show how many notes sit in each stage.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-digital-garden-status` - root, holds the tokens
- `__sprite` - hidden SVG symbols for the three plant icons (`#ik-dgs-seedling`, `-budding`, `-evergreen`)
- `__head` (`__title`, `__lede`) - heading
- `__filters` with `__filter` buttons and `__n` counts
- `__list` of `__note` items, each with `__link`, `__date` and `__tag` (the growth button)
- `data-ik-stage` on each note sets its stage and colours
- `__foot` with `__msg` and `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink`, `--ik-line` | card, text and border colours |
| `--ik-seedling`, `--ik-budding`, `--ik-evergreen` | stage accent colours |
| `--ik-seedling-bg`, `--ik-budding-bg`, `--ik-evergreen-bg` | tag backgrounds |
| `--ik-font`, `--ik-title-font` | font stacks |

Slots: the note titles, links and dates, each note's starting `data-ik-stage`, the heading and lede, and the messages in `script.js`.

## Behaviour
Pressing a tag cycles seedling, budding, evergreen, then back to seedling. The stages are saved in `localStorage` under `ik:digital-garden-status`. "Replant everything" restores the HTML's starting stages. The icon pops when a note grows; reduced motion skips the pop.

## Accessibility
Filters use `aria-pressed`; each tag has a full label naming the note and its stage; the status message is a polite live region. Stage is shown by icon and word as well as colour.

## Remix ideas
- A mossy terminal "git log" where stages are commit messages.
- A kawaii flower-pot shelf with each note growing a bigger bloom.
- A sticky-note corkboard with pins in three colours.
