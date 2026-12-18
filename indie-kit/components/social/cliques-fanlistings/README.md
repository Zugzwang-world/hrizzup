# Cliques and fanlistings
A wall of joined-club badges you can filter by topic and flip to see your member number.

## What it is
The fansite tradition of collecting badges for every fanlisting and clique you have joined. Each badge is drawn with CSS and a Unicode glyph; tapping it flips it over to show the member number and join date.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [scenemime.neocities.org](https://scenemime.neocities.org/) - Grid of about 19 fanlisting buttons and about 13 quiz-result buttons.
- [vanillamilkshake.neocities.org](https://vanillamilkshake.neocities.org/) - Grid of about 40 small linked fan badges for fanlistings, followed by clique lists.
- [antikrist.lol](https://antikrist.lol/) - Cliques page linked in nav.
- [artwork.neocities.org](https://artwork.neocities.org/) - Links to adopted pixels, cliques and guestbook.
- [avenue.neocities.org](https://avenue.neocities.org/) - Rings and Cliques section with site-of-the-month and clique badges.
- [caitsith.neocities.org](https://caitsith.neocities.org/) - Large linked images for a clique webring and a pictochat page.

## Anatomy
- `.ik-cliques-fanlistings` - root with tokens
- `__title`, `__sub` - heading and blurb
- `__chips` / `__chip` - topic filters (`data-tag`)
- `__grid` / `__cell` - one per club, carries `data-tag`
- `__badge` (`--pink`, `--mint`, `--butter`, `--lilac`, `--sky`, `--peach`) - the flip button
- `__face--front` (`__icon`, `__label`) and `__face--back` - the two sides
- `__count` - how many badges are showing

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-ink` | card and text colours |
| `--ik-line` | borders and active chip |
| `--ik-pink`, `--ik-mint`, `--ik-butter`, `--ik-lilac`, `--ik-sky`, `--ik-peach` | badge colours |
| `--ik-flip-time` | flip duration |
| `--ik-title` | title, glyphs and the little "member" tab |
| `--ik-focus` | keyboard focus outline |

Slots: club names, glyphs, member numbers, join dates, the filter tags.

## Behaviour
Filter chips hide badges whose `data-tag` does not match and update the count. Clicking a badge toggles `aria-pressed`, which flips it in CSS. Nothing is stored. Reduced motion swaps sides instantly.

## Accessibility
Badges and chips are real buttons with `aria-pressed`; the count is a status region. Both faces stay in the accessibility tree, so the member details are readable without flipping.

## Remix ideas
- Pixel-art 88x31 badges in a single tight row for a footer.
- Gothic black-and-red membership cards with wax-seal icons.
- A scrapbook board with slightly rotated, taped-on badges.
