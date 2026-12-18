# Game thumbnail picker
A shelf of tilted game thumbnails with callout flags; click one to open its rating, date and engine, click again to go back.

## What it is
A portfolio picker for a hobby game developer. The grid of picture cards swaps for one detail card with a bigger picture and a facts list, and swaps back on demand. Small flags mark the favourites and the most played.

## Seen on
[nomnomnami.com](https://nomnomnami.com/): Clickable game thumbnails open a detail block with rating, date and engine; clicking again returns to the picker, and callout labels mark popular and favourite entries. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-game-thumb-detail-flip` - root
- `__grid`, `__cell`, `__thumb` - the picker and each card button
- `__flag` (`--fav`, `--hot`) - callout labels
- `__detail`, `__art`, `__info`, `__name`, `__facts`, `__stars`, `__blurb` - the opened card
- `__back` - returns to the shelf

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | panel background |
| `--ik-ink` | text colour |
| `--ik-line` | outline and hard shadow colour |
| `--ik-accent` | focus and shadow accent |
| `--ik-fav` | fan-favourite flag colour |
| `--ik-hot` | most-played flag colour |
| `--ik-card` | thumbnail card background |
| `--ik-star` | rating stars |
| `--ik-font` | page font |
| `--ik-flip-time` | open and tilt speed |

Slots: title and subtitle, per game: data-ik-title, -date, -engine, -rating, -blurb, the inline SVG picture, callout flag text.

## Behaviour
A click copies the card's data attributes and picture into the detail block and hides the grid. The back button, a click on the big picture or the Escape key returns, and focus goes back to the card you came from. Nothing is stored. Reduced motion removes the tilt springs and the entry animation.

## Accessibility
Cards are real buttons named with the game and its flag; focus moves to the detail card on open and back to the card on close; the star rating has a spoken value; Escape closes.

## Remix ideas
- A dark arcade cabinet look with neon outlines and a CRT bezel.
- A bookshop version where covers are spines and the detail is a back-cover blurb.
- A trading-card style with holographic foil on the favourites.
