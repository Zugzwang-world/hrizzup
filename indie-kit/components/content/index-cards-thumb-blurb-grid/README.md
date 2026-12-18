# Article cards (thumbnail, title, blurb)
A loud grid of article cards, each with a drawn thumbnail, a bold title and a one-line blurb, plus topic filter chips.

## What it is
The front page of a site made of many small articles. Each card is a framed picture, a headline and one teasing line, slightly tilted like they were pinned up by hand. Chips above narrow the grid by topic.

## Seen on
- [bogleech.com](https://bogleech.com/): lists articles as cards with a thumbnail, a bold title and a one-line blurb. Ours is an original rebuild of the idea, with our own articles and drawings.

## Anatomy
- `.ik-index-cards-thumb-blurb-grid` - root and tokens
- `__head` (`__title`, `__tag`) - heading
- `__filters` and `__chip` - topic toggles
- `__grid` and `__card` (with `data-cat`) - the cards
- `__link` (a whole-card link) with `__thumb`, `__ctitle`, `__blurb`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | fonts |
| `--ik-bg` | panel colour |
| `--ik-ink` | text |
| `--ik-card` | card background |
| `--ik-border` | outlines and shadows |
| `--ik-accent`, `--ik-accent-2` | heading, hover and selected chip |
| `--ik-cols` | columns (the CSS lowers it on small screens) |

Slots: site title, tagline, chips, and each card's SVG, title, blurb and `data-cat`.

## Behaviour
Choosing a chip hides cards from other topics. All shows everything. Nothing is stored. Reduced motion removes the hover lift.

## Accessibility
Each card is one link so a screen reader hears title and blurb together. Chips are buttons with `aria-pressed`. Thumbnails are hidden from assistive tech.

## Remix ideas
- A muted museum catalogue with square photo plates and small-caps titles.
- A trading-card look with rarity stripes and a number in the corner.
- A newspaper front page with the first card spanning two columns.
