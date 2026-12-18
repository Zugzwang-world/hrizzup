# Three-shelf icon link sidebar
A sidebar of three titled link groups (personal pages, fandom shrines, misc), each link with a small icon bullet.

## What it is
The tidy way to keep a growing personal site findable: links sorted onto shelves, each shelf with a bold tab heading and each link with a tiny icon in a box. The demo wears a nautical, parchment look.

## Seen on
[seafare.neocities.org](https://seafare.neocities.org/): three titled groups of link lists with small icon bullets. Ours is an original rebuild of the idea, with our own icons, names and copy.

## Anatomy
- `.ik-three-shelf-icon-link-sidebar` - root `nav`, holds the tokens
- `__group` - one shelf (a `section`)
- `__heading` - the shelf title
- `__list` and `__link` - the list and each link; `aria-current="page"` marks the current one
- `__icon` - the small boxed bullet (a Unicode symbol; swap for inline SVG if you like)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of headings and links |
| `--ik-bg` | sidebar background |
| `--ik-heading-bg`, `--ik-heading-color` | shelf headings |
| `--ik-link`, `--ik-link-hover-bg` | links and their hover |
| `--ik-icon`, `--ik-rule` | icon colour, dotted rules and icon borders |
| `--ik-current-bg`, `--ik-current-color` | the current page |

Slots: the group headings, each link's text, icon and `href`, and `data-ik-current`.

## Behaviour
The script sets `aria-current` from `data-ik-current` and, in the demo only, moves it on click. Nothing is stored. Reduced motion removes the icon tilt.

## Accessibility
Labelled `nav`, headings and lists in order, visible focus, icons `aria-hidden`. On narrow screens the sidebar becomes a full-width block above the content.

## Remix ideas
- Gingham tablecloth background and bakery icons for a recipe-swap sidebar.
- Terminal green with bracketed `[+]` bullets and heading rows like a file tree.
- Make each group a folding `details` shelf for sites with fifty links.
