# Sitemap tree (collapsible)
A file-explorer style site map: folders with [+]/[-] boxes that open and close, dotted connector lines, and Open all / Close all.

## What it is
A cream window with a blue title bar listing a personal workshop site as a tree. Folders (Projects, Journal) open and close; leaves are page links; the current page is highlighted. A status line counts how many pages are showing.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [petrapixel.neocities.org](https://petrapixel.neocities.org/) - Collapsible nav groups (Website, Lists, Creations, Fun Stuff, Coding) with pixel icon links and new badges.

## Anatomy
- `.ik-sitemap-tree-collapsible` - root window
- `__bar`, `__title`, `__tools`, `__tool` - title bar and Open all / Close all buttons (`data-act`)
- `__tree` and nested `__children` - the lists
- `__node` and `__node--folder` - one entry
- `__toggle` - folder button with `aria-expanded`; `__box` and `__folder` are drawn in CSS
- `__leaf` - a page link with a `__file` icon
- `__status` - the live count

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-window`, `--ik-ink` | window and text |
| `--ik-bar`, `--ik-bar-text` | title bar |
| `--ik-line` | connector lines |
| `--ik-folder`, `--ik-folder-edge` | folder icon |
| `--ik-hover`, `--ik-current` | hover and current-page fill |
| `--ik-focus` | focus outline |

Slots: every folder and page name, and the starting open state through `aria-expanded` and `hidden` on each folder (keep the two in step).

## Behaviour
Clicking a folder toggles its children. Open all and Close all set every folder. Up and Down arrows move through visible items. The open or closed state is saved per tree in `localStorage` under `ik:sitemap-tree-collapsible:<n>`. No animation.

## Accessibility
Folders are real buttons with `aria-expanded`; closed children are `hidden` so they leave the tab order; pages are links; the page count is a status region.

## Remix ideas
- Green-on-black terminal `tree` output with `|--` lines.
- Hand-drawn cork-board index cards pinned in nested stacks.
- A cosy library catalogue with drawer labels.
