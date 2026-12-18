# Section signposts
A wooden signpost on a hill: each section is an arrow-shaped board pointing left or right, with distances and a green you-are-here board.

## What it is
A site menu dressed as a trail signpost. Every board is a link; arrows alternate direction, each carries a joke distance, and the board you are on turns green with a star. A little paper flag at the foot says where you are standing.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bridget.party](https://bridget.party/) - Signpost image that changes on hover.

## Anatomy
- `.ik-section-signposts` - root nav, scene and token holder
- `__crest` - the painted title plaque
- `__list` / `__item` (`--left`, `--right`) - the post and each board's row
- `__board` - the arrow link; holds `__label` and `__dist`
- `__flag` - the "Standing at" paper tag

## Customise
| Token | Controls |
|---|---|
| `--ik-wood`, `--ik-wood-dark`, `--ik-wood-light` | board wood |
| `--ik-paint`, `--ik-ink` | lettering and small text |
| `--ik-current` | current board colour |
| `--ik-post`, `--ik-ground` | post and grass |
| `--ik-font`, `--ik-font-sign` | fonts |
| `--ik-swing` | straighten-on-hover speed |

Slots: crest text, labels, distance lines. Alternate `--left` and `--right` on the list items; add as many boards as you like.

## Behaviour
Boards tilt slightly and straighten on hover or focus. Because the demo links go nowhere, the script moves the green "you are here" state to the clicked board and updates the flag; the choice is remembered in `localStorage` under `ik:section-signposts`. On a real site, drop the click handler and set `aria-current` in your page template. Reduced motion removes the transition.

## Accessibility
A labelled `nav` holding a list of real links. The current board has `aria-current="page"`, shown also by a star and green colour, not colour alone. Focus draws a blue outline. The flag is `aria-live="polite"`.

## Remix ideas
- Snow-covered ski-resort signs with piste colours (green, blue, red, black) as board colours.
- Sci-fi space-station corridor signs with glowing arrows instead of wood.
- A beachfront boardwalk with sun-bleached boards and seagull silhouettes.
