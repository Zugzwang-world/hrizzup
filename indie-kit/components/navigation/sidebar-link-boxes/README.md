# Sidebar link boxes
A stack of titled, colour-coded boxes, each holding a short list of links.

## What it is
The personal-site sidebar: "Around Here", "Snack Break", "Cool Friends". Each box has a striped title bar, a drop-shadowed border and links with a little symbol bullet. Each box can carry its own colours. Pure CSS.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sidebar-link-boxes` - root `<aside>`, holds the tokens and the width
- `__box` - one `<nav>` box; modifiers `--mint` and `--sun` swap its colours
- `__title` - the box heading
- `__list` - the link list; the current page uses `aria-current="page"`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-box-bg`, `--ik-box-border` | box fill and border/shadow |
| `--ik-title-bg`, `--ik-title-text` | title bar |
| `--ik-link`, `--ik-link-hover-bg` | link text and hover/current fill |
| `--ik-bullet` | the bullet character, as a CSS string |
| `--ik-width` | sidebar width |

Slots: box titles, link labels and hrefs. Add a new box by copying a `<nav>` and optionally a modifier that sets the colour tokens.

## Behaviour
No script and no storage. Hover underlines links with a wavy line; there is no animation.

## Accessibility
Each box is a labelled `<nav>` landmark (titled by its heading). Current page via `aria-current`. Visible focus outline; contrast checked on every colour set.

## Remix ideas
- Dark gothic boxes with blood-red titles and bat bullets.
- Terminal panes with `+--[ title ]--+` ASCII borders.
- Paper-label boxes with torn edges for a zine.
