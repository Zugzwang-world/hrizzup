# Pages in progress board
A whole-page "what's coming" sitemap laid out as a bakery chalkboard: live pages, pages in the oven and ideas resting, with progress meters and votes.

## What it is
Instead of a dry sitemap, a personal site lists every page it plans to have in three chalkboard columns. Finished pages link out; unfinished ones show a progress meter and an "I'd eat that" button so visitors can vote for what gets built next. A search box filters the cards.

## Seen on
A pages-in-progress list naming planned pages such as fashion inspiration, a pixel club, a gallery, mixtapes, covers and poems, as seen on [hillhouse.neocities.org](https://hillhouse.neocities.org/). This is an original rebuild of the idea with a bakery theme, invented pages and our own code.

## Anatomy
- `.ik-pages-in-progress-board` - the page shell
- `__head`, `__logo`, `__nav` - banner and navigation
- `__board`, `__intro`, `__title`, `__lede`, `__find` - chalkboard heading and search
- `__cols`, `__col`, `__col-title` - the three status columns
- `__list`, `__card`, `__meter`, `__vote` - each page's card (`data-ik-pct` sets the meter)
- `__none`, `__foot` - empty message and footer

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-chalk-font` | page and chalkboard fonts |
| `--ik-wood`, `--ik-wood-dark` | frame |
| `--ik-slate` | board colour |
| `--ik-chalk`, `--ik-chalk-dim` | text colours |
| `--ik-butter`, `--ik-berry`, `--ik-mint` | status accents |
| `--ik-meter-bg` | meter track |

Slots: columns and cards are plain HTML; change `data-ik-pct` and the vote number, or rename the three columns.

## Behaviour
The script sets each meter from `data-ik-pct`, toggles votes (one per card, remembered in `localStorage` as `ik:pages-in-progress-board`) and filters cards by text, hiding empty columns. No animation.

## Accessibility
Real headings per column, links and buttons; meters are labelled images with a text percentage; votes use `aria-pressed`. The wavy underline is decorative.

## Remix ideas
- A subway line map where each page is a station that is open, under works, or planned.
- A garden bed plan: live pages are in bloom, building pages are seedlings.
- A pixel-art kanban with three coloured lanes and a retro blinking "NEW" tag on recent pages.
