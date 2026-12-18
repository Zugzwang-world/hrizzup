# Index cards
A recipe-box deck of ruled index cards you can page through and flip over to read the back.

## What it is
Cream index cards with a red header line and blue rules, stacked like a card file. Use it for recipes, lyrics, facts, favourite quotes or a "things I know" list.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bogleech.com](https://bogleech.com/) - Thumbnail, bold title and one-line blurb cards for each article.
- [detondev.neocities.org](https://detondev.neocities.org/) - Three titled fragments each with a one-line poetic caption, acting as teasers for pages.

## Anatomy
- `.ik-index-cards` - root with tokens and `data-ik-start`
- `__box-title` - heading above the deck
- `__deck` - the stack; each `__card` holds an `__inner` that flips
- `__face--front` / `__face--back` - the two sides; `__tag`, `__title`, `__line` inside (every row is exactly 1.9em, so text sits on the printed rules at any size), plus an optional `__stain` tin ring
- `__controls` with `__btn` buttons (`data-act` prev, flip, next) styled as the wooden box
- `__count` - live "card n of N" text

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typewriter font stack |
| `--ik-paper`, `--ik-ink` | card and text colours |
| `--ik-rule`, `--ik-margin` | blue rules and red lines |
| `--ik-wood`, `--ik-wood-dark` | the box under the controls |
| `--ik-flip-time` | flip duration |

Slots: the box title, each card's tag, title and lines, each back, and `data-ik-start`.

## Behaviour
Next and prev slide the top card off the pile; flip turns the current card over in 3D. Left and right arrow keys also page when focus is inside. Nothing is stored. Reduced motion removes the flip and slide so cards swap instantly.

## Accessibility
Only the visible face of the current card is exposed to assistive tech (the rest get `aria-hidden`). Controls are buttons, the flip button reports `aria-pressed`, and the counter is a polite live region.

## Remix ideas
- Pastel kawaii cards with sticker corners for a trading-notes box.
- Green-bar computer fanfold card with dot-matrix print.
- Dark chalkboard cards for a bar menu.
