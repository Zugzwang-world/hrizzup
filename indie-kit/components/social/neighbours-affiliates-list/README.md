# Neighbours and affiliates list
A list of friend sites with a badge, a link and a blurb each, sortable and with visited ticks.

## What it is
The "sites I like" page every personal site ends up with: a street of neighbours, each with an 88x31-style badge drawn in CSS, a name and a sentence about why you love them. Visitors can sort the list and the links they have clicked get a tick.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [badgraph1csghost.neocities.org](https://badgraph1csghost.neocities.org/) - 'Neocities Neighbours' as rows of site names separated by vertical bars in three rows.
- [caramelfevers.neocities.org](https://caramelfevers.neocities.org/home) - A centred owl box that showcases a neighbour site, with a small close 'x' beneath.
- [devils.gay](https://devils.gay/) - 'Friends & affiliates' section with invitation to visit.
- [foolsparadise.neocities.org](https://foolsparadise.neocities.org/) - Grid of about 21 neighbour buttons in rows of three.
- [lainzine.org](https://lainzine.org/) - Four friend sites listed.
- [petrapixel.neocities.org](https://petrapixel.neocities.org/) - Supporter and neighbour button grids with hover previews.

## Anatomy
- `.ik-neighbours-affiliates-list` - root, tokens live here
- `__head`, `__title`, `__intro` - striped banner and intro line
- `__bar`, `__sort`, `__tally` - sort buttons and the visited count
- `__list` / `__item` - one neighbour; `data-name`, `data-added`, `data-id` drive sorting and memory
- `__badge` (`--a` to `--f`) - the CSS badge; `__link`, `__blurb`, `__mark`
- `__foot` - the swap-links note

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and heading fonts |
| `--ik-page`, `--ik-row-alt` | panel and alternate-row colours |
| `--ik-ink` | text colour |
| `--ik-accent` | title and tick colour |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-edge-light`, `--ik-edge-dark` | bevel edges |
| `--ik-banner-a`, `--ik-banner-b` | banner stripes |

Slots: the intro and footer text, each `li` (name, blurb, badge text, `data-added` order number).

## Behaviour
Sort buttons reorder the list (newest, A to Z, shuffle). Clicking a neighbour's link ticks it and stores the ids in `localStorage` under `ik:neighbours-affiliates-list`; the demo links do not navigate. Reordering plays a short slide-in, removed with reduced motion.

## Accessibility
Sort buttons use `aria-pressed`; the tally is a polite live region; badges are decorative and hidden from screen readers. Visible dotted focus rings.

## Remix ideas
- A dark terminal "friends.txt" with ASCII bullets.
- Postcard-style cards with stamps instead of badges.
- A pastel kawaii version with star bullets and a sparkle on hover.
