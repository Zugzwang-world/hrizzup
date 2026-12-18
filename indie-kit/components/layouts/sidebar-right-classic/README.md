# Sidebar right (classic)
Journal-style page shell with tabbed header, posts on the left and a column of widgets on the right.

## What it is
The blog-era layout: reading comes first, extras (about, plant of the week, archives, friends) sit in a column on the right. Below 640px the widgets drop under the posts and flow into a grid.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sidebar-right-classic` - root and token holder
- `__header` with `__kicker`, `__title`, `__tabs` - the leafy banner and file-tab navigation
- `__body` - two-column grid
- `__content` with `__post`, `__post-title`, `__meta`, `__more` - the posts
- `__side` with `__widget`, `__widget-title`, `__list`, `__pick` - the right column
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | page font |
| `--ik-paper`, `--ik-ink` | background and text |
| `--ik-leaf`, `--ik-leaf-dark` | greens for rules, borders, footer |
| `--ik-blush` | header tint |
| `--ik-side-bg`, `--ik-side-width` | widget column colour and width |
| `--ik-link` | link colour |

Slots: title, tabs, post text, widget contents, footer.

## Behaviour
Pure HTML and CSS; a two-column grid with a flexible left column. No script, no storage, no motion.

## Accessibility
Landmarks for header, nav, aside (labelled) and footer; `aria-current` on the active tab; focus outline visible; text contrast above 4.5:1.

## Remix ideas
- Rotate it to a neon-on-black "night garden" with glowing widget borders.
- Swap the tabs for bookmark-ribbon links and give widgets washi-tape corners.
- Move the widgets into a collapsible drawer for a quiet modern journal.
