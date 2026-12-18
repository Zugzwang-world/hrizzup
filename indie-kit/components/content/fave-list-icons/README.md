# Favourites list with icons
A "my favourite things" card: each category has a hand-drawn icon, a favourite, a one-line reason and a heart for visitors to agree.

## What it is
The staple of personal profile pages, rebuilt as an icon grid. Each row is a tiny SVG badge plus a label, the favourite and a joke. Visitors can heart the ones they share and a tally reacts.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-fave-list-icons` - root and tokens
- `__title`, `__intro`, `__tally`
- `__list` of `__item`s (modifier `--on` when agreed)
- inside each item: `__icon` (SVG), `__text` with `__label`, `__fave`, `__why`, and a `__heart` button

## Customise
| Token | Controls |
|---|---|
| `--ik-card`, `--ik-ink` | card and text colours |
| `--ik-accent` | title, labels and pressed heart |
| `--ik-border` | dotted and row borders |
| `--ik-row`, `--ik-row-on` | row and agreed-row backgrounds |
| `--ik-muted` | reason text |
| `--ik-icon-size` | icon badge size |
| `--ik-font` | font |

Slots: intro line, each row's SVG icon and three text lines, the tally messages in the script.

## Behaviour
Clicking a heart toggles that row and updates the tally text. The set of agreed rows is saved in `localStorage` under `ik:fave-list-icons`. Rows tilt slightly when agreed; reduced motion removes the tilt and fade.

## Accessibility
Each heart is a real button with a descriptive `aria-label` and `aria-pressed`; the tally is a polite live region; icons are decorative.

## Remix ideas
- A pixel-art version with 16x16 sprite icons and chunky borders.
- A gothic "dark favourites" list with bat and skull badges in black and plum.
- A scrapbook version with tape strips, snapshot-style icons and handwritten reasons.
