# Sticky notes
A corkboard of editable, draggable sticky notes in three colours, with add, delete and tidy-up.

## What it is
The paper-note wall of a personal site: little coloured squares you can type on, drag around, throw away and add more of. Handy for a "currently" board, a to-do wall or a visitor memo space.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sticky-notes` - root with tokens
- `__bar` - toolbar with `__title`, `__add` buttons (one per colour) and `__reset`
- `__board` - the cork surface the notes live on
- `__note` (`--butter`, `--pink`, `--mint`) - one note
- `__head` with `__grip` (drag handle) and `__close`
- `__text` - the editable textarea

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font stack |
| `--ik-cork`, `--ik-cork-dot` | board colour and speckle |
| `--ik-frame` | frame and toolbar colour |
| `--ik-ink` | text colour |
| `--ik-butter`, `--ik-pink`, `--ik-mint` | the three note colours |
| `--ik-note-size` | note width |

Slots: board title, each note's text, and per note `data-x`, `data-y` (percent of the board) and `data-tilt` (degrees).

## Behaviour
Pointer events drag a note by its grip; the arrow keys nudge a focused grip. Notes are clamped to the board and stored as percentages so they follow the board when it resizes. Everything (text, colour, position) is saved in `localStorage` under `ik:sticky-notes`; "tidy up" restores the markup defaults. Reduced motion removes the lift transition.

## Accessibility
Text areas and buttons are native and labelled. Arrow keys move notes, so dragging is never required. Focus rings are thick and visible. No flashing.

## Remix ideas
- A whiteboard with neon dry-erase marker notes.
- Dark-mode "terminal sticky notes" in green on black.
- Cherry-blossom pastel notes with washi-tape corners.
