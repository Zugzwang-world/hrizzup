# File explorer window
A folders-and-files window with a folder tree, address bar, back and up buttons, and switchable icon and list views.

## What it is
A sage-and-cream explorer window for browsing an invented hard drive. Folders open by double-click or Enter, the tree on the left follows along, and the pane switches between big icons and a detailed list. Icons are drawn in CSS: folders, pictures, sounds, web pages and text files.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [ginder.neocities.org](https://ginder.neocities.org/) - Three folder icons with labels like desktop items.

## Anatomy
- `.ik-file-explorer` - root and tokens
- `__titlebar`, `__ctrl` - title bar and decorative buttons
- `__toolbar` with `__btn`, `__address`, `__views` - navigation, address and view switch
- `__tree` and `__node` - folder tree
- `__pane` (`--icons` or `--list`), `__item`, `__ico`, `__label`, `__meta` - the contents
- `__status`, `__count`, `__info` - status bar

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-face`, `--ik-light`, `--ik-dark` | window face and bevels |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar |
| `--ik-pane`, `--ik-select`, `--ik-select-text` | pane and selection |
| `--ik-folder`, `--ik-folder-dark` | folder icons |

Slots: edit the `TREE` object at the top of `script.js` (name, `kids`, or `kind`/`size`/`date` for files; kinds are `img`, `snd`, `web`, `txt`), and `data-ik-view="list"` to start in list view.

## Behaviour
The script builds the tree and pane from the object, tracks a back history, and redraws on every navigation. Files only show their details in the status bar. Nothing is stored. Nothing animates.

## Accessibility
Items are buttons inside a labelled listbox; `aria-selected` marks the chosen item and `aria-current` the open folder; Enter opens folders; the status bar is a polite live region.

## Remix ideas
- A phone-style grid launcher where folders are rounded tiles.
- A green-screen directory listing with ASCII icons.
- A "downloads" window whose files link to real pages on your site.
