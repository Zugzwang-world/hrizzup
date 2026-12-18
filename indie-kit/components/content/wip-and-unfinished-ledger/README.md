# Work-in-progress ledger
Two honest lists on a taped workbench card: what is being worked on, and which pages are not finished.

## What it is
A transparency block for a personal site. Projects have progress bars and a short, human note that opens on click. Beside them sits a list of unfinished pages with a remark each. A button sorts the projects by how near they are to done.

## Seen on
- [hisahito.neocities.org](https://hisahito.neocities.org/): honest lists of what is being worked on and unfinished pages. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-wip-and-unfinished-ledger` - root card (hazard tape on top)
- `__head`, `__title`, `__sub` - heading
- `__col`, `__col--bad` - the two columns
- `__list`, `__item` - projects; each holds a `details` with `__name`, `__bar` and a percent
- `__sort` - the sort toggle
- `__pages` - unfinished pages list

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-paper`, `--ik-ink`, `--ik-border` | card, text, outline |
| `--ik-tape` | tape stripe and button |
| `--ik-good`, `--ik-bad` | bar colour, unfinished accent |
| `--ik-bar-bg` | empty bar |

Slots: set `data-ik-pct` on each item and add a matching width rule, or change the width in CSS for your own values.

## Behaviour
The sort button reorders the project list by `data-ik-pct` and back. Nothing is stored.

## Accessibility
Native `details` for notes, bars labelled with text, percent written beside each bar, keyboard-focusable sort button.

## Remix ideas
- A dark terminal "TODO" board with ASCII bars.
- A garden-patch version where each project is a seedling stage.
- A cork board with pinned index cards.
