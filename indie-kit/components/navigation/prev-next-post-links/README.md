# Previous and next post cards
Two taped-on postcards linking to the older and newer diary entry, with a pinned you-are-here badge between them.

## What it is
The footer of a blog entry: where to go back to, where to go next. Each card shows a tiny drawn picture, the direction, the title and the date, and lifts when you point at it. The middle badge links back to the list of all entries.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [silvallyplushie.neocities.org](https://silvallyplushie.neocities.org/) - 'See older news' archive link.

## Anatomy
- `.ik-prev-next-post-links` - root nav and token holder
- `__card` with `--prev` / `--next` - the two postcards
- `__tape`, `__pic` (`--rain`, `--sun`), `__dir`, `__name`, `__date` - parts of a card
- `__home` - the centre badge, with `__pin`, `__here`, `__all`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-muted` | card paper, text and date colours |
| `--ik-accent` | direction labels and the badge |
| `--ik-tape`, `--ik-edge` | tape and outline colours |
| `--ik-pic-a`, `--ik-pic-b` | picture colours |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-lift-time` | hover lift speed |

Slots: titles, dates, the two drawn pictures (or swap in your own), badge text. Remove a card at the start or end of your archive.

## Behaviour
No script. CSS only: cards tilt a little and straighten and lift on hover or keyboard focus. Under 560px wide the badge drops to its own row. Reduced motion removes the transition.

## Accessibility
Real links in a labelled `nav`, with `rel="prev"` and `rel="next"`. The badge carries `aria-current="page"`. Decorative pictures and tape are hidden from screen readers.

## Remix ideas
- Snapshot frames with handwriting captions and a washi-tape pattern.
- Dark terminal look: two bracketed `[< prev]` and `[next >]` boxes with a blinking cursor.
- Library due-date slips, with the entry number stamped in a purple ink.
