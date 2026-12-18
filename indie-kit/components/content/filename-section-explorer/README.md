# Sections as files (explorer window)
Page sections labelled like files (.txt, .exe, .log, .lnk) inside a retro folder window; click a file to open its section.

## What it is
Instead of headings, every section of the page is a file in a pretend folder. The extension tells the visitor what to expect: `.txt` is prose, `.exe` runs a tiny program, `.log` is a list of updates, `.lnk` holds links.

## Seen on
[ginder.neocities.org](https://ginder.neocities.org/): sections there were labelled with file extensions. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-filename-section-explorer` - root, window frame and tokens
- `__titlebar`, `__menu`, `__status` - the window chrome
- `__files` - the file list (a tablist) holding `__file` buttons with an `__icon` each
- `__pane` - the content area with one `__panel` per file
- `__run` and `__out` - the button and screen of the `.exe` section

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | interface and content fonts |
| `--ik-face` | window grey |
| `--ik-title-a`, `--ik-title-b` | title bar gradient and selection |
| `--ik-paper`, `--ik-ink` | pane and text colours |
| `--ik-accent` | extension colour, focus ring |

Slots: path in the title bar, the about.txt pixel pie (inline SVG, `__pie`) and its `__facts` cards, file names, each section's text, the `LINES` array in script.js, `data-ik-start` (file opened first).

## Behaviour
Clicking a file (or using arrow keys) shows its panel and updates the status bar. Run types the program output line by line. Nothing is stored. With reduced motion the output appears whole.

## Accessibility
Tab pattern: one tab stop in the list, arrows move, Home and End jump. Panels are labelled by their file. Output is a polite live region. Focus rings are visible.

## Remix ideas
- A green-phosphor terminal with `ls` output instead of a window.
- A phone home screen where each section is an app icon with a file-type badge.
- Cardboard moving boxes, each labelled with a marker-pen extension.
