# Sidebar left (classic)
Page shell with a banner header, fixed-width left navigation column, bordered content boxes and a footer.

## What it is
The default personal-site layout of the late 90s: a banner on top, a button-style menu down the left, and the real content in boxes to its right. Under 600px the menu folds into a wrapped row above the content.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sidebar-left-classic` - root, the whole page shell and token holder
- `__header` with `__logo`, `__title`, `__tagline` - the banner
- `__body` - two-column grid (nav, main)
- `__nav` with `__nav-title`, `__links`, `__widget`, `__counter` - the left column
- `__main` with `__box`, `__box-title`, `__log` - content boxes
- `__footer` - closing strip

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | page font |
| `--ik-nav-width` | width of the left column |
| `--ik-page-bg`, `--ik-ink` | page and text colours |
| `--ik-header-bg`, `--ik-header-ink` | banner, box titles, footer |
| `--ik-accent` | shadows, double rule, headings |
| `--ik-nav-bg`, `--ik-box-border`, `--ik-link` | nav column, borders, links |

Slots: title and tagline, the SVG logo, nav links, sidebar widgets, content boxes, footer text.

## Behaviour
Pure HTML and CSS. A grid gives the nav a fixed width and the content the rest; below 600px the grid becomes one column. No script, no storage, no motion.

## Accessibility
Header, nav, main and footer are real landmarks; the current page uses `aria-current`; links have a visible focus outline. Text colours are well above 4.5:1.

## Remix ideas
- Swap the cream and navy for black and hot pink with a spiderweb banner for a gothic fan page.
- Turn the nav buttons into pixel-art stone tablets for a fantasy game shrine.
- Put the nav on a sticky rail with tiny icons for a modern-minimal portfolio.
