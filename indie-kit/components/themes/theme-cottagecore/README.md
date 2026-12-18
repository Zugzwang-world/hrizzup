# Theme: gingham cottage
A gingham-and-sage cottagecore homepage skin with stitched cards, handwritten headings, floral sprigs and a seed-packet counter.

## What it is
A cottagecore skin: a gingham tablecloth page, cream cards edged like stitching, handwritten headings, little CSS flowers and leaf sprigs in the banner, and nav links shaped like paper garden tags.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-cottagecore` - root, the whole homepage shell, holds the tokens
- `__banner` - site title (`__title`), tagline (`__tagline`) and two decorative spans (`__deco`)
- `__nav` - five links, the current one marked `aria-current="page"`
- `__body` - the two columns: `__main` (`__about`, `__updates`) and `__side` (`__status`, `__badges`, `__counter`)
- `__box` - the shared panel class; `__heading`, `__link`, `__badge`, `__count`, `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box and panel background |
| `--ik-text` | body text colour |
| `--ik-accent` | accent colour (buttons, bars, highlights) |
| `--ik-accent-text` | text colour on the accent |
| `--ik-border` | border and bevel colour |
| `--ik-heading-font` | heading font stack |
| `--ik-body-font` | body font stack |
| `--ik-link` | link and nav text colour |
| `--ik-gingham` | check colour of the gingham |
| `--ik-rose` | flower petal colour |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script and no animation; the gingham is two overlapping translucent stripe gradients.

## Accessibility
Body text is dark brown on cream (over 9:1); all text sits on solid cream panels rather than on the gingham. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Make it autumn: swap sage for pumpkin and the roses for oak leaves.
- Turn gingham into a blue-and-white tea towel check.
- Add a pressed-flower border around the about box.
