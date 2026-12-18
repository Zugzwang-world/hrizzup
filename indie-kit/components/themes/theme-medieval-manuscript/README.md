# Theme: medieval manuscript
Illuminated-manuscript skin for a personal homepage: parchment, rubricated headings, gold-ruled boxes and a drop cap.

## What it is
A complete skin on the shared sample homepage (banner, five-link nav, about box, three updates, widgets column, footer), dressed as a page from a monastery's copybook. Small-caps headings in rubric red, lapis-blue title, gold double rules inside every box.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-medieval-manuscript` - root and token holder
- `__banner`, `__title`, `__cap`, `__tagline` - site banner with illuminated initial
- `__nav`, `__link`, `__link--current` - the five links
- `__box`, `__heading` - every content box
- `__drop`, `__text` - about box and its drop cap
- `__updates`, `__date` - the dated list
- `__side`, `__status`, `__badges`, `__badge`, `__counter` - widgets column
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page colour |
| `--ik-surface` | box background |
| `--ik-text` | text |
| `--ik-accent` | headings, current link |
| `--ik-border` | rules and borders |
| `--ik-gold` | gold trim |
| `--ik-blue` | title and links |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: every piece of copy in the skeleton.

## Behaviour
Pure CSS, no script, no storage, no motion. The widgets column drops below the content under 640px.

## Accessibility
Landmarks and `aria-current` on the active link; drop caps are hidden from screen readers; text is dark brown on parchment well above 4.5:1; visible focus rings.

## Remix ideas
- A Celtic knotwork version in green and ochre.
- A burnt, water-stained codex with scorched edges.
- A modern "illuminated README" for a software project.
