# Window (rounded teal)
A rounded teal-gradient folder window with a task sidebar, selectable files and glossy control buttons.

## What it is
The early-2000s "friendly" window: a glossy title bar (here sea-teal, with an amber close button and leaf-shaped buttons) with rounded top corners, a pale sidebar of tasks and details, and a grid of files. Colours and shapes are our own; a mix-tape folder stands in for any gallery, downloads page or link list.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-window-luna-blue` - root, tokens and width
- `__frame` - teal outer shell, focus target
- `__titlebar`, `__icon`, `__title`, `__controls`, `__btn--min|max|close` - title strip and buttons
- `__content` - body row
- `__side`, `__panel`, `__panelhead`, `__tasks`, `__details` - the sidebar
- `__files`, `__file`, `__tape` - the selectable items (each a toggle button); `__tape--peach|rose|mint|sky|lemon` colour the cassette's paper label
- `__status` - the beige status strip under the window (item count and a joke)
- `__restore` - pill that appears after closing

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | UI font |
| `--ik-edge` | window border colour |
| `--ik-title-top`, `--ik-title-mid`, `--ik-title-bottom` | active title bar gradient |
| `--ik-title-text`, `--ik-inactive` | title text and unfocused colour |
| `--ik-paper`, `--ik-ink` | file area and text |
| `--ik-side-top`, `--ik-side-bottom`, `--ik-panel` | sidebar |
| `--ik-close` | close button colour |
| `--ik-width` | normal width |

Slots: title, task list, file names, each file's `data-ik-info` text, the label colour modifier on each tape, and the two status-bar texts.

## Behaviour
Clicking a file selects it and prints its note in the Details panel. Minimise rolls the window up to its title bar, the middle button (or double-click on the title) toggles a wider window, close hides it until you press the pill. Nothing is stored. Transitions are not used, so reduced motion changes nothing.

## Accessibility
Real buttons with labels; files are `aria-pressed` toggles; the details panel is a polite live region; focus rings are bright yellow. The sidebar stacks above the files on narrow screens.

## Remix ideas
- Swap to a pink-and-chocolate scheme for a bakery fan page.
- Turn the files into a photo gallery with thumbnails and captions in Details.
- Make the sidebar a link list for a small webring directory.
