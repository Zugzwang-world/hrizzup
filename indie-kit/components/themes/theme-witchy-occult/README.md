# Theme: witchy occult
Moon-and-herb occult skin for a personal homepage: deep plum, gold lettering, sage accents and a tarot-card widget box.

## What it is
A complete skin on the shared sample homepage (banner, five-link nav, about box, three updates, widgets column, footer). Night-plum page, gold italic title, double-ruled amethyst boxes, a crescent in the corner and the widgets housed in an arched tarot-card frame.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-witchy-occult` - root and token holder
- `__banner`, `__moons`, `__title`, `__tagline` - site banner
- `__nav`, `__link`, `__link--current` - the five links
- `__box`, `__box--card`, `__heading` - content boxes and the arched card
- `__text` - about copy
- `__updates`, `__date` - dated list
- `__side`, `__status`, `__badges`, `__badge`, `__counter` - widgets column
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page colour |
| `--ik-surface` | box background |
| `--ik-text` | text |
| `--ik-accent` | gold headings, current link |
| `--ik-border` | box borders |
| `--ik-sage` | secondary text |
| `--ik-blood` | counter accent |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: every piece of copy in the skeleton.

## Behaviour
Pure CSS, no script, no storage, no motion. The widgets column drops below the content under 640px.

## Accessibility
Landmarks and `aria-current`; the moon row is hidden from screen readers; light text on deep plum clears 4.5:1; visible focus rings.

## Remix ideas
- A sunny kitchen-witch version in cream, terracotta and basil green.
- A cyber-occult variant with neon violet and monospace runes.
- A seasonal Yule skin in evergreen and candle-gold.
