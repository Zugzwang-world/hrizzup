# Diary journal page
A ruled diary page of dated entries with mood and now-playing lines, a mood filter and sticky-note sidebar.

## What it is
A teenager's web diary: ruled paper with a red margin and punched holes, handwritten headings, entries that each carry a mood and a "now playing" line, a row of mood chips that filters entries, and taped sticky notes for bio, currently and friends.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [miela583.neocities.org](https://miela583.neocities.org/) - Dated entries each logging one game played the day before.
- [fauux.neocities.org](https://fauux.neocities.org/) - Posts stacked with title, byline, date and rule.

## Anatomy
- `.ik-diary-journal-page` - shell
- `__sheet`, `__holes` - the paper
- `__head`, `__title`, `__sub`, `__filter`, `__chip` - heading and mood filter
- `__entries`, `__entry`, `__date`, `__meta` - entries
- `__foot` - paging line
- `__side`, `__note` - sticky notes

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | page or paper colour |
| `--ik-line` | borders and rules |
| `--ik-margin` | margin line colour |
| `--ik-ink` | main text colour |
| `--ik-pen` | pen colour for dates and links |
| `--ik-chip` | highlight colour |
| `--ik-note` | sticky-note colour |
| `--ik-font-hand` | handwriting font stack |
| `--ik-font-type` | typewriter font stack |

Slots: diary title and owner; entry date, mood, music line and text; sidebar notes.

## Behaviour
Clicking a mood chip shows only entries with that `data-ik-mood`. The choice is remembered in `localStorage` under `ik:diary-journal-page`.

## Accessibility
Mood filter buttons use aria-pressed and filter by hiding entries with the hidden attribute; no flashing; reduced motion has nothing to stop.

## Remix ideas
- Midnight goth diary in black and burgundy with a candle icon.
- Bullet-journal grid paper with washi tape and stickers.
- A travel log with stamps, ticket stubs and a map margin.
