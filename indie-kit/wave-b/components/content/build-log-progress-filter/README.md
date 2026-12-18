# Build log with progress and filters
A site-building update log with a striped progress meter, kind tags, filter chips and an oldest/newest order switch.

## What it is
The update log of a site that is being built in public, turned into a little construction report: each dated entry is tagged as a page, widget or art, a hazard-striped meter shows how much of the planned site exists, and visitors can filter the log or flip its order.

## Seen on
- [sunfishdreamworld.neocities.org](https://sunfishdreamworld.neocities.org): a dated home-page update log listing each page and widget as it was added. Ours is an original rebuild of that idea, with invented entries.

## Anatomy
- `.ik-build-log-progress-filter` - root card; `data-ik-planned` sets how many bits are planned
- `__head`, `__title`, `__meter-label`, `__meter` - heading and the progress meter
- `__tools`, `__chip`, `__chip--order` - filter chips and the order switch
- `__list`, `__entry`, `__tag` - the log; each entry has `data-ik-kind` (`page`, `widget`, `art`)
- `__next` - the next-up line
- `--reversed` - modifier the order switch adds

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | card background |
| `--ik-ink`, `--ik-muted` | main and small text |
| `--ik-line` | borders and shadow |
| `--ik-stripe-a`, `--ik-stripe-b` | meter stripes |
| `--ik-chip`, `--ik-chip-on`, `--ik-chip-on-ink` | chips and tags |
| `--ik-font`, `--ik-font-mono` | fonts |
| `--ik-fill-time` | meter fill speed |

Slots: the title, each entry (date, kind, text), `data-ik-planned`, the next-up line.

## Behaviour
The script counts the entries, compares them with `data-ik-planned` and fills the meter. Chips show only one kind of entry; the order switch flips the list between oldest and newest first. Nothing is stored. With reduced motion the meter appears full-size at once.

## Accessibility
The count is plain text next to the decorative meter. Chips are toggle buttons with `aria-pressed`; all controls have a visible focus outline. Hidden entries are removed from the reading order. Dark text on cream passes 4.5:1.

## Remix ideas
- Pixel RPG quest log: entries become quests, the meter an XP bar, tags become item icons.
- Pastel scrapbook: washi-tape meter, handwritten dates and heart-shaped chips.
- Terminal changelog: green on black, tags as `[feat]` and `[art]`, the meter as a row of `#` characters.
