# Uppercase-label update archive
A long, scrollable archive of dated updates, each with an uppercase date, a NEW BLOG or NEW GAME style label and a link, filterable by kind.

## What it is
For sites that have been making things for years. Each row is a date, a small black label saying what kind of thing it is, and a link. The list scrolls inside its box, and filter chips narrow it to one kind. The demo holds twenty rows; the same markup scales to hundreds.

## Seen on
[emreed.net](https://emreed.net/): about ninety dated entries back to 2018, each with an uppercase date, a label like NEW BLOG or NEW GAME, and a link. Ours is an original rebuild of the idea, with our own entries, filter and look.

## Anatomy
- `.ik-uppercase-label-update-archive` - root `section`, holds the tokens
- `__head`, `__title`, `__count` - header bar and the live count
- `__filters` and `__chip` - filter buttons (`data-ik-filter`)
- `__list` and `__row` - the scroll box and an entry (`data-ik-kind`)
- `__date`, `__label`, `__link` - the three parts of a row
- `__empty` - shown when a filter matches nothing

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-bg`, `--ik-ink` | page and ink colours |
| `--ik-date` | date colour |
| `--ik-label-bg`, `--ik-label-color` | label tags |
| `--ik-accent` | highlights and the active chip |
| `--ik-rule` | row separators |
| `--ik-height` | height before the list scrolls |

Slots: each row's `data-ik-kind`, date, label text and link; the chip names must match the kinds.

## Behaviour
Clicking a chip hides rows of other kinds, updates "N OF TOTAL" and scrolls the list to the top. Nothing is stored. Demo `#` links are blocked from jumping.

## Accessibility
Chips are toggle buttons with `aria-pressed`; the count is a status region; the list can be scrolled by keyboard. Dates use the `time` element. On narrow screens each row stacks.

## Remix ideas
- Colour each label by kind (blog blue, game red) in a sticker-book style.
- Group rows under sticky year headings.
- Add a text search box above the chips for archives with hundreds of rows.
