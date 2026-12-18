# Stamp links with visit note
A sheet of perforated 99x56 stamps that lead to your other accounts; pressing one opens a handwritten visit note first.

## What it is
Each stamp is a tiny hand-drawn SVG scene with a perforated edge. Pressing a stamp pins a postmarked note beneath the sheet telling the visitor what lives behind that door, with an "open it" link and a "not now" button.

## Seen on
[cco0orn.neocities.org](https://cco0orn.neocities.org/): small stamps that double as links to the owner's other accounts. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-stamp-links-visit-note` - root with tokens
- `__sheet` - the list of stamps
- `__stamp` (+ `--moss`, `--rose`, `--sky`, `--sun`, `--ink`) - a button holding the SVG and `__label`
- `__note` - the visit note: `__postmark`, `__title`, `__name`, `__text`, `__go`, `__close`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | label and note font |
| `--ik-paper` | stamp paper |
| `--ik-ink` | text colour |
| `--ik-postmark` | postmark and active label |
| `--ik-accent` | link and focus colour |
| `--ik-note-bg` | note background |
| `--ik-gap` | gap between stamps |
| `--ik-lift` | hover lift time |

Slots: the SVG art (keep the 99x56 viewBox), `data-name`, `data-note`, and the `href` of `__go` (set it per stamp in your own script if each goes elsewhere).

## Behaviour
Press a stamp to show its note; press it again, "not now" or Escape to hide it. Nothing is stored. Reduced motion removes the lift and the note's fade.

## Accessibility
Stamps are buttons with `aria-pressed`; the note is a polite live region; focus rings are visible; no flashing.

## Remix ideas
- Dark neon "ticket stubs" with a glowing edge.
- Pixel-art stamps in a Game Boy green palette.
- Pressed-flower stamps for a cottagecore blog, with a wax-seal note.
