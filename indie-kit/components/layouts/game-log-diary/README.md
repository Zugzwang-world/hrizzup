# Game log diary
A memory-card style diary page where each dated entry logs the one game played the day before.

## What it is
A personal-site page shell: title banner, five-link navigation, a column of dated entries and a "save data" sidebar. Each entry is a button row (date, game, hours) that opens to a short note and a star rating.

## Seen on
- [miela583.neocities.org](https://miela583.neocities.org/): a diary home page whose dated entries each record one game played the day before. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-game-log-diary` - root shell and tokens
- `__header`, `__title`, `__tagline` - banner
- `__nav`, `__link` - navigation (`.is-current` marks the page)
- `__entries`, `__entry` - the list; `__toggle` is the button row, `__note` the hidden body
- `__side`, `__all` - sidebar stats and the open-all button
- `__footer` - last-saved line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | page font |
| `--ik-bg`, `--ik-surface`, `--ik-card` | backgrounds |
| `--ik-text`, `--ik-dim` | text colours |
| `--ik-accent`, `--ik-border` | highlights and frames |
| `--ik-speed` | note drop-open time |

Slots: the title, tagline, links, each entry's date, game, hours, note and stars, and the sidebar stats.

## Behaviour
Clicking an entry toggles its note. "open all notes" opens or closes every entry. Nothing is stored. Reduced motion removes the drop animation.

## Accessibility
Entry toggles are real buttons inside headings with `aria-expanded`; hidden notes use `hidden`. Focus rings are visible, text is high contrast, nothing flashes.

## Remix ideas
- A cosy paper version: lined notebook, pencil handwriting font, washi tape on each date.
- A handheld-LCD version with olive-green screen and chunky pixel fonts.
- A weekly version where each row is a day of the week with a tiny cartridge icon.
