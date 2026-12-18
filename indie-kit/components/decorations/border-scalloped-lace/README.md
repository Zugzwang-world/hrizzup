# Scalloped lace borders
Paper cards with a scalloped doily edge, punched eyelets and a dotted running stitch.

## What it is
A card whose edge is a row of half-circle bumps on all four sides, cut with a CSS mask, so the page behind shows between the scallops. Tiny punched holes follow the bumps and a dotted stitch runs just inside. Variants change colour and scallop size.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-border-scalloped-lace` - the card (cream by default); holds the tokens
- `::before` - the dotted stitch
- `--blue`, `--mint` - colour and scallop-size variants
- `__title`, `__text`, `__sign` - content
- `__shelf` - demo wrapper (adds the soft drop-shadow, which follows the scallops)

## Customise
| Token | Controls |
|---|---|
| `--ik-r` | scallop radius (and the scalloped margin) |
| `--ik-paper` | card colour |
| `--ik-hole` | eyelet dots |
| `--ik-stitch` | dotted stitch colour |
| `--ik-fg`, `--ik-title` | text colours |
| `--ik-pad` | padding inside the scallops |
| `--ik-font` | font stack |

Slots: title, text and signature. `--ik-d` is derived (twice the radius) and should not be set.

## Behaviour
CSS only. The bumps are stretched with `round` so a whole number of scallops fits any width. Because masking removes outside shadows, put a `filter: drop-shadow()` on a wrapper.

## Accessibility
Plain text in an `article`; the stitch ignores pointer events. High contrast. No motion.

## Remix ideas
- Black paper with white lace for a funeral-parlour guestbook.
- A postage-stamp version with inward notches instead of bumps.
- Pressed-flower doily with a tea stain in one corner.
