# Custom cursors (inline SVG set)
Six original mouse cursors drawn as inline SVG data URIs, shown as museum cases you can hover to try on.

## What it is
Indie pages love a custom pointer. This set needs no image files: each cursor is a tiny SVG written straight into a CSS custom property (`--ik-cursor`) and applied with `cursor: var(--ik-cursor)`. Links get a separate token, `--ik-cursor-link` (a white glove). Each case is its own root, so you can lift a single cursor, or all six.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [cco0orn.neocities.org](https://cco0orn.neocities.org/) - Custom cursor effect, credited.
- [displayman.neocities.org](https://displayman.neocities.org/) - Lightning-style cursor taken from a cursor site.
- [liedown1.neocities.org](https://liedown1.neocities.org/) - A small cursor image link repeated at top and bottom of pages.

## Anatomy
- `.ik-cursor-custom-set` - one case; the root class goes on every item
- `--arrow`, `--paw`, `--wand`, `--glove`, `--target`, `--pencil` - variants that only set the cursor tokens and the band colour
- `__no`, `__pad`, `__art`, `__name`, `__note`, `__link` - the label, display pad, full-size drawing, title, caption and a link that shows the link cursor
- The `__demo-board`, `__demo-title`, `__demo-sub`, `__demo-grid` wrappers exist only for the demo page

## Customise
| Token | Controls |
|---|---|
| `--ik-cursor` | the cursor over the case: `url("data:...") x y, fallback` |
| `--ik-cursor-link` | the cursor over links |
| `--ik-font`, `--ik-name-font` | label and title fonts |
| `--ik-card`, `--ik-ink` | card and text colours |
| `--ik-band` | colour of the band across the top |
| `--ik-pad` | colour of the display pad |
| `--ik-lift` | how far a case lifts when hovered |

Slots: names, captions and the link text. To add a cursor, write an SVG (about 32 by 32), escape `<` as `%3C`, `>` as `%3E` and `#` as `%23`, put it in a `url("data:image/svg+xml,...")` after your own `--ik-cursor`, then give the **hotspot** (the x y pixel that counts as the click point) and a keyword fallback.

## Behaviour
Pure CSS, no script. Browsers draw cursor images up to 128 by 128 pixels (32 is the safe, crisp size); the keyword after the comma is used if an image fails to load. Cases lift slightly on hover; reduced motion removes the lift.

## Accessibility
A custom cursor changes only the pointer's picture, never what can be clicked, and touch screens ignore it, so each case also shows the artwork in full. Every cursor has a dark or white outline so it reads on light and dark backgrounds. Links keep their focus ring and a keyboard-visible outline. Avoid very large cursors and never rely on a cursor to convey meaning.

## Remix ideas
- A set of tiny planets and rockets for a space-themed fan site.
- Wooden-spoon and whisk cursors for a recipe blog, with a rolling pin over links.
- Pixel swords and shields that swap on hover for a tabletop-game page.
