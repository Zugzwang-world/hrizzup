# Shrine list index
A whole-page layout that lists a fan's shrines to stories and characters as emblem cards with status badges and a working filter.

## What it is
The front page of a fan site made of shrines: a banner, a left menu, and a list of cards, one per fandom or character, each with a drawn emblem, a one-line description, an open/building badge and a last-updated date. The menu's filter shows all, only finished shrines or only those still being built. All fandoms here are invented.

## Seen on
- [funnyorangecat.neocities.org](https://funnyorangecat.neocities.org/): a list of shrines to fandoms and characters. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-shrine-list-index` - the whole page shell
- `__head`, `__eyebrow`, `__title`, `__tag` - banner
- `__body` - holds the menu and the list
- `__nav`, `__nav-h`, `__filters`, `__count` - left menu with filter
- `__main`, `__list` - the shrine list
- `__shrine` - one card (`data-ik-status="open|building"`) with `__emblem`, `__name`, `__what`, `__meta`, `__badge`
- `__empty` - message when a filter matches nothing
- `__foot` - footer

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-bg`, `--ik-ink`, `--ik-card` | page, text, card |
| `--ik-head`, `--ik-head-2` | banner gradient and links |
| `--ik-line` | borders and shadows |
| `--ik-accent` | hover and current page |
| `--ik-open`, `--ik-wip` | badge colours |

Slots: copy a `<li class="ik-shrine-list-index__shrine">` for each new shrine and swap the emblem SVG.

## Behaviour
The filter hides cards whose `data-ik-status` does not match and updates the shown count. Links are `#` placeholders. Nothing is stored. There is no animation. Below 640px the menu becomes a row above the list and cards stack.

## Accessibility
Header, nav, section and footer landmarks; filter buttons expose `aria-pressed`; badges are text. Dark plum text on cream passes 4.5:1, white badge text on dark green and brown too.

## Remix ideas
- A night-sky version where shrines are constellations on a star chart.
- A pixel-art temple-gate version with torii-style cards and lantern bullets.
- A library-catalogue version where each shrine is a card in a drawer.
