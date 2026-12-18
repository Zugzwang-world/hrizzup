# Favourites shelf by media
Tabbed shelves of favourite movies, series, music, games grouped by platform and manga, each item a small drawn cover.

## What it is
A "things I love" page organised by medium. Each tab opens a shelf of tiny covers standing on a wooden board; the games shelf is further split by platform, its three shorter shelves standing side by side. Covers are drawn in CSS gradients, with no image files.

## Seen on
[xiokka.neocities.org](https://xiokka.neocities.org/): favourites lists of movies, series, music artists, games by platform and manga, each with a small image. Ours is an original rebuild of the idea, with our own art and invented titles.

## Anatomy
- `.ik-faves-platform-shelf` - root glass panel and tokens
- `__head`, `__title`, `__sub` - heading
- `__tabs` and `__tab` - tab buttons; `__shelf` holds `__panel` per tab
- `__groups` - side-by-side platform shelves in the games tab, each a `__group` with smaller covers; `__plat` - platform heading; `__row` - one wooden shelf; `__item` with `__cover`, `__t`, `__s`
- cover modifiers `--c1`..`--c8` (colours) and `--circle`, `--tri`, `--stripe`, `--dots`, `--sun`, `--diamond` (emblems)
- `__foot` - status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ink` | font and text |
| `--ik-glass`, `--ik-glass-edge`, `--ik-tab` | panel and tab colours |
| `--ik-wood`, `--ik-wood-dark` | shelf boards |
| `--ik-accent` | selected tab and focus |
| `--ik-cover` | cover size |

Slots: add an item by copying an `li` and choosing a colour and emblem class; add a tab and panel pair for a new medium.

## Behaviour
Tabs switch panels and update the status line. Nothing is stored. Reduced motion removes the cover lift on hover.

## Accessibility
Tablist with roving tabindex, arrows, Home and End; panels labelled by their tab; covers `aria-hidden`.

## Remix ideas
- Cassette-spine shelf for music and VHS spines for movies.
- Dark arcade cabinet look with neon platform headings.
- Cosy library with leather book spines, one shelf per tab.
