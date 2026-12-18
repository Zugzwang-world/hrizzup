# Three columns with resource sidebars
Classic centre-and-two-sidebars page: resources and neighbour buttons on the left, zines and characters on the right.

## What it is
The holy-grail layout: header, three columns, footer. The left sidebar lists resources and a grid of neighbour buttons; the right one lists zine issues and characters.

## Seen on
[lupinus.neocities.org](https://lupinus.neocities.org/): a centre column with resource and neighbour sidebars on the left and magazine and character pages on the right. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-three-column-resource-sidebars` - page shell with tokens
- `__header` (`__title`, `__tagline`)
- `__body` - grid of `__left`, `__main`, `__right`
- `__h`, `__list`, `__buttons` and `__btn`, `__note`, `__doodles`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-side` | page and sidebar backgrounds |
| `--ik-border` | rules and frames |
| `--ik-ink`, `--ik-accent`, `--ik-link` | text, title, links |
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-side-width` | sidebar width |

Slots: every list, the button labels and the main text.

## Behaviour
No script. Below 760px it becomes one column with the main content first.

## Accessibility
Landmarks (`aside` with labels, `article`), visible focus, readable contrast.

## Remix ideas
- A dark terminal skin with green text and boxed sidebars.
- A pastel diary with washi-tape headings.
- A fan-wiki look with a table of contents in the left bar.
