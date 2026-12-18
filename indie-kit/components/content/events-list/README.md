# Events list
Band-flyer style dated events list with tilted date blocks, filter chips and an I'm-going toggle that remembers.

## What it is
A "shows and stuff" page for a band, club or craft fair: each entry has a tilted date sticker, a title, a blurb and a tag. Visitors can filter to what is coming up and mark events they plan to attend.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-events-list` - root and tokens
- `__head`, `__title`, `__sub` - heading
- `__filters`, `__chip`, `__count` - filter chips and live count
- `__list` and `__item` - events, each with `data-ik-date` (YYYY-MM-DD) and a unique `data-id`
- `__date` - the date block; `__body` - title, blurb; `__tag`
- `__going` - the toggle button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | fonts |
| `--ik-bg`, `--ik-card` | panel and card colours |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-pink`, `--ik-lime` | accents |
| `--ik-date-bg`, `--ik-date-text` | date block |
| `--ik-line` | outlines |

Slots: title, tagline, each event's date, title, blurb and tag.

## Behaviour
The script compares each `data-ik-date` with today to mark entries as upcoming or past, wires the filter chips, and stores the ids you are going to under `ik:events-list`. Past events show a disabled "was fun" button. Reduced motion removes the button pop.

## Accessibility
Ordered list, `<time>` elements, buttons with `aria-pressed`, and a polite count of visible events.

## Remix ideas
- A letterpress concert poster with serif type and a single ink colour.
- A cottagecore village-fete noticeboard with pinned paper cards.
- A cyber terminal "cron schedule" with blinking cursor next to the next event.
