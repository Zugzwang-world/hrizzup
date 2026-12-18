# Notebook paper page
A whole site page drawn as a sheet of lined school notebook paper with a margin line, punched holes and coloured index tabs.

## What it is
A diary-style layout: a wavy-underlined title, dated entries, a ticked to-do list and a "turn the page" footer, all sitting on the ruled lines (every line of text is exactly one rule tall). Navigation is a stack of divider tabs poking out of the right edge.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-notebook-paper-page` - root and page shell
- `__holes` - three punched holes
- `__tabs`, `__tab--a` to `--d` - divider tabs (`aria-current="page"` marks the current one)
- `__sheet` - the paper, with margin line and ruled background
- `__head`, `__kicker`, `__title` - owner line and title
- `__entry`, `__date`, `__hl` - diary entries and a highlighter span
- `__todo`, `__done` - checklist
- `__foot`, `__sticker`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font stack |
| `--ik-paper` | paper colour |
| `--ik-line` | ruled line colour |
| `--ik-margin` | margin line and title colour |
| `--ik-ink` | main text colour |
| `--ik-pencil` | secondary text |
| `--ik-hole` | colour seen through the holes |
| `--ik-highlight` | highlighter colour |
| `--ik-lh` | ruled line height (text rhythm) |

Slots: owner line, title, entries, to-do items, tab names, footer, sticker.

## Behaviour
Pure CSS. Tabs slide out a little on hover or focus; reduced motion removes the slide. Under 560px the tabs move above the paper as a row.

## Accessibility
Tabs are plain links with a visible focus ring and `aria-current`. Navy ink on cream is above 10:1; the grey pencil text is above 6:1. Decorative holes and sticker are hidden from screen readers.

## Remix ideas
- Graph-paper version with a square grid and a spiral binding along the top.
- Dark "chalkboard notebook" with white chalk ink.
- A recipe-book variant with grease stains and a bookmark ribbon.
