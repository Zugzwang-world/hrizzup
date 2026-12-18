# Pixel icon nav groups
A site menu split into collapsible drawers of pixel-icon links, with red NEW tags, open/close all and a you-are-here line.

## What it is
A sitemap that behaves like a chest of drawers. Each group header is a button that opens or closes its list of links; every link has a tiny 8x8 pixel icon drawn by the script, and fresh pages carry a wiggling NEW tag that disappears once you visit them.

## Seen on
- [petrapixel.neocities.org](https://petrapixel.neocities.org/): collapsible link groups with pixel icons and new badges on a personal home page.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-pixel-icon-nav-groups` - root nav
- `__title` - small heading
- `__group` - one drawer; `__head` and `__toggle` - the header and its button; `__arrow`, `__count`
- `__list` - the links; `__link` - one link (`aria-current="page"` when active)
- `__icon` - holder filled with an SVG from `data-icon`; `__new` - the tag
- `__status` and `__tools` - the you-are-here line and open/close all buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font for everything |
| `--ik-bg`, `--ik-panel` | menu and drawer-header backgrounds |
| `--ik-ink`, `--ik-edge` | text and border colours |
| `--ik-accent`, `--ik-hover` | icon/current colour, hover highlight |
| `--ik-badge`, `--ik-badge-ink` | NEW tag colours |
| `--ik-speed` | arrow turn time |

Slots: drawer names and counts, each link's text and `data-icon` (house, face, mail, book, heart, star, flower, disk, cd, pad, code), and the NEW tags. Add icons by adding an 8-row bitmap to `ICONS` in script.js.

## Behaviour
Clicking a header toggles its drawer; open state is remembered in `localStorage` under `ik:pixel-icon-nav-groups`. Open all and close all work on every drawer. Clicking a link (demo only: `preventDefault`) marks it current, updates the status line and removes its NEW tag. Hover makes the icon hop; NEW tags wiggle slowly. Reduced motion stops both.

## Accessibility
Real buttons with `aria-expanded`/`aria-controls`, hidden lists leave the tab order, icons are `aria-hidden`, focus rings are thick and visible, and the status line is a polite live region.

## Remix ideas
- A cosy night-time version in plum and gold with star icons.
- Tabbed pastel kawaii drawers with bouncy open animation.
- A terminal-green tree with `[+]` and `[-]` markers instead of arrows.
