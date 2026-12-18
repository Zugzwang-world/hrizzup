# Minimal void with draggable shapes
A dark, quiet home page whose menu is six shapes you can drag about and press.

## What it is
A whole home page with no menu bar. Six plain shapes float in a dashed field; each one is a link, and each can be dragged wherever the visitor likes (the page remembers). Under the field sit the small things such a page keeps: where you have arrived, a few field notes, door links, a link-back button with its code, and a tiny browser note.

## Seen on
[bisha.neocities.org](https://bisha.neocities.org): borrowed the structure and the mood (title, one instruction line, shapes as movable navigation, a profile link, one link-back button, a tiny note). Ours is an original rebuild: every word, name, shape and line of code is our own.

## Anatomy
In page order, with the kit pattern each section matches:
- `.ik-minimal-void-draggable-shapes` - the page shell and its tokens (`--live` is added by the script)
- `__title` (`__name`, `__sub`) - site title: page header
- `__hint` - the one instruction line: `notice-warning-boxes`
- `__shapes` with `__shape` (`--circle`, `--triangle`, `--square`, `--diamond`, `--half`, `--plus`), `__glyph`, `__label` - `draggable-shape-nav`
- `__status` - four one-line readouts (currently, mood, shapes moved, lights): status line
- `__lower` - the grid that holds the four small sections
- `__arrival` (`__where`, `__tidy`) - where the pressed shape leads, and the reset button: part of `draggable-shape-nav`
- `__log` (`__entries`) - three dated field notes: updates list
- `__profile` (`__doors`) - angle-bracket text links: `contact-links-card`
- `__button` (`__badge`, `__orb`, `__code`, `__copy`) - `buttons-88x31-set`
- `__notice` - the tiny browser note: `notice-warning-boxes`
- `__footer` - sign-off line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | shape field and code box |
| `--ik-ink` | text, and the half-moon shape |
| `--ik-dim` | quiet secondary text |
| `--ik-accent` | links, focus ring, the plus shape |
| `--ik-border` | dashed frames, rules, dot grid |
| `--ik-shape-a` to `--ik-shape-d` | circle, triangle, square and diamond colours |
| `--ik-heading-font`, `--ik-font` | title font and body font |
| `--ik-shape-size` | size of every shape |
| `--ik-drift` | how slowly the shapes bob |

Slots: the title and sub line, the hint, each shape's label, its `href`, its starting place (`data-ik-x`, `data-ik-y`, 0 to 100) and its arrival line (`data-ik-to`), the field notes, the door links, the badge text and code, the note and the footer. Add a shape by copying one link and giving it a new `data-ik-key`.

## Behaviour
Without the script the shapes are an ordinary wrapping row of links. The script places each shape from its data attributes, lets it be dragged with mouse, pen or finger (kept inside the field), and saves the places in `localStorage` under `ik:minimal-void-draggable-shapes:<n>`. A press that is not a drag marks the shape as the current page and writes its arrival line; on a real site, let the link go to its page instead by removing `preventDefault` for presses. "tidy the shapes" puts everything back and forgets the saved places. "copy the code" copies the link-back code, or selects it when the clipboard is not allowed. With reduced motion the shapes and the badge orb hold still.

## Accessibility
Shapes are real links in a labelled `nav`: Tab reaches them, Enter travels, arrow keys nudge. The current shape carries `aria-current`, the arrival line is a polite live region, glyphs are hidden from screen readers, and text keeps at least 4.5:1 on the dark page.

## Remix ideas
- Paper-white page with cut-out construction-paper shapes and a pencil-grid field.
- Swap the shapes for six fridge magnets (letters of your name) on a brushed-steel field.
- A pastel nursery version: clouds, a moon and stars that drift, with rounded handwriting labels.
