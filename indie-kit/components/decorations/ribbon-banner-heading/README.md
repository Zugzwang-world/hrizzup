# Ribbon banner heading
Headings dressed as ribbons, from a folded-tail banner to a swallowtail tag.

## What it is
Four ribbon styles that all use real heading elements. The red banner has notched tails with tiny fold triangles tucked behind it; the teal and gold flags poke out of their cards on one side; the small tag has swallowtails at both ends.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-ribbon-banner-heading` - root and tokens
- `__ribbon` - any ribbon heading; modifiers `--red` (default look), `--teal`, `--gold`, `--tag`
- `__ribbon::before` / `::after` - the left and right tails with their fold triangles
- `__top`, `__grid`, `__card`, `__lead`, `__list`, `__link` - the sample page

## Customise
| Token | Controls |
|---|---|
| `--ik-red`, `--ik-red-dark`, `--ik-red-fold` | face, tail and fold of the main ribbon |
| `--ik-teal*`, `--ik-gold*` | the two flags |
| `--ik-ribbon-text` | lettering colour |
| `--ik-card`, `--ik-ink` | page and text |
| `--ik-font` | heading and body font |

Each ribbon reads `--c` (face), `--d` (tail) and `--f` (fold), so a new colour is three lines.

## Behaviour
Pure CSS. Hover tilts a ribbon a little; reduced motion switches that off.

## Accessibility
Real headings keep the document outline. Ribbon text is white on a dark red, teal or dark text on gold, all above 4.5 to 1.

## Remix ideas
- Pixel-art ribbons with stepped corners and a bitmap font.
- Black-and-gold luxe banners for a gothic invitation.
- Torn-kraft-paper strips instead of satin.
