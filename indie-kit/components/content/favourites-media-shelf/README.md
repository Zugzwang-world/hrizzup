# Favourites media shelf
A wooden bookcase of favourite books, tapes and games drawn in CSS; click one to read your note about it.

## What it is
The "my favourites" grid, rebuilt as furniture. Books stand as spines of different heights and colours, music and games sit as front-facing cases with paper labels. Choosing one lifts it off the shelf and shows a note card underneath.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [gyarutobii.neocities.org](https://gyarutobii.neocities.org/) - Bold category labels with plain-text lists.
- [xiokka.neocities.org](https://xiokka.neocities.org/) - Favourites lists of movies, series, music artists, games grouped by platform, and manga, each with a small image.

## Anatomy
- `.ik-favourites-media-shelf` - root, tokens
- `__title` - heading above the case
- `__case` - the frame, holding two `__row`s (`--books`, `--tapes`)
- `__item` - a button per favourite; its text sits in a `span`; `data-title`, `data-kind`, `data-note` feed the card
- `__card` with `__kind`, `__name`, `__note` - the details panel

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-wood`, `--ik-wood-dark`, `--ik-wood-light` | the wooden frame and shelf boards |
| `--ik-back` | back panel |
| `--ik-card-bg`, `--ik-card-text` | note card and case labels |
| `--ik-accent` | kind label |
| `--ik-focus` | selected and focus outline |

Each item can set its own `--ik-c` colour in CSS (see the `nth-child` rules). Add an item by copying a button; adjust height and width in CSS.

## Behaviour
Clicking an item selects it and writes its data attributes into the card; clicking it again clears it. Only one is selected at a time. Nothing is stored.

## Accessibility
Buttons with `aria-pressed`, a polite live region for the card and a clear focus ring. The shelf rows scroll sideways inside themselves if the screen is very narrow. Reduced motion stops the lift animation.

## Remix ideas
- A record-store crate with sleeves flipping up as you browse.
- A neon arcade cabinet row where each favourite is a game marquee.
- A mossy windowsill with plants and paperbacks instead of a bookcase.
