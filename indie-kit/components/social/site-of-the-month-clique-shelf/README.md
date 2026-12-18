# Site of the month and clique shelf
A "rings & cliques" panel with a gold site-of-the-month plaque you can page through and a shelf of clique badges with fine print.

## What it is
The corner of a personal site where you show off who you hang out with: a gold plaque for the site of the month (with a small drawn thumbnail and a past-winners pager) beside a wooden shelf of clique badges. Hovering or focusing a badge reads out the clique's name, size and your member number.

## Seen on
Inspired by the rings and cliques section on [avenue.neocities.org](https://avenue.neocities.org/). This is an original rebuild of the idea, with its own code, art and copy.

## Anatomy
- `.ik-site-of-the-month-clique-shelf` - root and tokens
- `__title` - the section heading
- `__sotm` - left column: `__eyebrow`, `__plaque` holding one `__entry` per month (`__month`, `__thumb`, `__name`, `__blurb`), and `__pager` (`__prev`, `__count`, `__next`)
- `__cliques` - right column: `__badges` list of `__badge` links (colour modifiers like `--moth`) and the `__note` line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | body and heading fonts |
| `--ik-paper`, `--ik-ink` | page and text colours |
| `--ik-border`, `--ik-accent` | frame colour and pink accent |
| `--ik-gold-light`, `--ik-gold`, `--ik-gold-dark` | the plaque metal |
| `--ik-shelf` | the shelf wood |

Slots: each `__entry` (month, name, blurb, thumbnail modifier), each badge's `data-ik-note` fine print and glyph. Badge colours come from `--ik-b1` and `--ik-b2` on each modifier.

## Behaviour
The pager shows one entry at a time and wraps around. Hovering or focusing a badge writes its `data-ik-note` into the note line and restores the hint afterwards. Nothing is stored. Reduced motion removes the badge lift.

## Accessibility
Pager buttons have labels and the counter is a polite live region. Badges are real links and show their note on keyboard focus too. Thumbnails are decorative and hidden from screen readers.

## Remix ideas
- Pastel kawaii version: pink plaque, cloud-shaped badges, heart pager.
- Dark gothic version: pewter plaque, candle-flame accents, black shelf.
- Turn the badges into 88x31 pixel buttons on a grey cork board.
