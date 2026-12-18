# Directory listing sidebar
A sidebar of link rows grouped as local folders, external and shortcuts, written like a terminal directory listing in amber phosphor.

## What it is
Link groups that look like the output of `ls -l`: a permission string, then a name. Internal pages are folders, outside sites are symbolic links with an arrow, and shortcuts are aliases. Choosing a row types a fake command into the pane beside it.

## Seen on
- [freckleskies.neocities.org](https://freckleskies.neocities.org/home): link rows labelled "local folders:", "external:" and "shortcuts:" that read like a directory listing.

Ours is an original rebuild of the idea, with our own site, names and copy.

## Anatomy
- `.ik-directory-listing-sidebar` - root and tokens
- `__bar` - the title bar
- `__side`, `__group`, `__head`, `__rows` - the sidebar, a group, its heading and its list
- `__perm` and `__name` - the two columns of each row
- `__pane`, `__prompt`, `__path`, `__cmd`, `__out`, `__tip` - the reading area

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-screen` | screen colour |
| `--ik-glow`, `--ik-dim`, `--ik-hot` | text, quiet text, bright text |
| `--ik-select`, `--ik-select-text` | current row |
| `--ik-chrome`, `--ik-chrome-text` | frame and title bar |
| `--ik-side-width` | sidebar width |

Slots: group headings, permission strings, link names and each link's `data-ik-kind` (dir, file, ext, alias), `data-ik-path` and `data-ik-text`.

## Behaviour
Clicking a row marks it current and rewrites the prompt and the text. Up and down arrows move focus through the rows. Links are `href="#"`; point them at real pages and remove the click handler. Nothing is stored. Only the blinking cursor animates; reduced motion keeps it still.

## Accessibility
Each group is a section with a heading; links are real links; the current row has `aria-current` and a colour change, not colour alone (it is also filled). The pane is a polite live region. The cursor blink is slower than once a second.

## Remix ideas
- A pale green-on-cream mainframe printout with perforated edges.
- File manager look with small folder glyphs, sizes and dates in extra columns.
- A pastel "my computer" tree for a kawaii desktop theme.
