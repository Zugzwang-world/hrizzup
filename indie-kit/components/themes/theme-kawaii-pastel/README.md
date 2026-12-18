# Theme: pastel sweets
A soft pink pastel homepage skin with polka dots, dashed candy borders, sparkles and a heart-shaped counter.

## What it is
A kawaii skin: polka-dot pink wallpaper, cream cards with dashed candy borders, scalloped banner edge, pastel pill nav buttons in different flavours and a heart-wrapped visitor counter.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-kawaii-pastel` - root, the whole homepage shell, holds the tokens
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
| `--ik-mint` | second candy colour |
| `--ik-lilac` | third candy colour |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script. Two sparkles twinkle slowly and nav pills hop up on hover; reduced motion removes both.

## Accessibility
Dark plum text on cream and the link colour on cream both clear 4.5:1. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Go mint and lemon instead of pink for a "soda fountain" version.
- Use a tiny CSS cat face instead of sparkles in the banner.
- Make the dot wallpaper into gingham for a picnic variant.
