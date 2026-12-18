# Pixel resource column
A chunky centred-column graphics-resource home page: text nav, calm-mode warning, stamps, 88x31 button wall, webring and hyphen footer.

## What it is
A starter home page for a site that gives away tiny graphics. The page itself is a specimen sheet: it shows off the stamps, buttons and animated vines it offers. The demo is the invented Crumbs &amp; Pixels.

## Seen on
- [pixelsafari.neocities.org](https://pixelsafari.neocities.org): borrows the single chunky column, the eight-link category nav, the warning box flanked by sprites and the specimen-sheet idea. This is an original rebuild; all art and text are new.

## Anatomy
Sections in page order, with the kit pattern each corresponds to:
- `.ik-pixel-resource-column__nav` - eight category links (`navbar-button-row`)
- `.ik-pixel-resource-column__header` - big pixel title and tagline
- `.ik-pixel-resource-column__warning` - flicker warning with sprites and a calm switch (`notice-warning-boxes`)
- `.ik-pixel-resource-column__stats` - "has served N visitors" line (`visitor-stats-box`)
- `.ik-pixel-resource-column__vine` - animated vine divider, used twice (`divider-animated`)
- `.ik-pixel-resource-column__stamps` - eight 99x56 stamps, flags and pictures (`stamps-99x56-set`)
- `.ik-pixel-resource-column__buttons` - twelve 88x31 badges with a code box (`button-wall-88x31`)
- `.ik-pixel-resource-column__ring` - prev / random / next webring box (`webring-badge-widget`)
- `.ik-pixel-resource-column__badge` - best-viewed note (`badge-best-viewed`)
- `.ik-pixel-resource-column__footer` - nav repeated with hyphens (`footer-link-bar`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | column background |
| `--ik-ink`, `--ik-muted` | text and outline colours |
| `--ik-accent`, `--ik-accent-2`, `--ik-link` | pink, yellow and blue accents |
| `--ik-border` | frame colour |
| `--ik-font`, `--ik-heading-font` | font stacks |
| `--ik-step` | offset of the hard title shadow (2px to 5px) |

Slots: `data-ik-total` (starting visitor count), `data-ik-ring` (member names split by `|`), `data-ik-start-index`; the button labels and `data-ik-code` slugs in the wall.

## Behaviour
The script adds your own visit to the visitor total (kept in `localStorage` under `ik:pixel-resource-column:visits`), toggles calm mode (saved, and on by default when the system asks for reduced motion), writes a badge's HTML into the code box and copies it, and steps through the webring. Vines and sprites animate in CSS only.

## Accessibility
Everything is a real link or button; calm mode and reduced motion both stop all animation; the code box is labelled; the stamps have text alternatives. Nothing flashes faster than twice a second.

## Remix ideas
- A lavender-and-silver dollhouse skin with heart stamps and lace dividers.
- A terminal version: black column, green text and ASCII dividers.
- A recipe-card resource site giving away printable kitchen labels.
