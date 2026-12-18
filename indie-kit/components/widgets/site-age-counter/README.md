# Site age counter
A certificate-style 'this site is N days old' counter with years-months-days split, unit buttons and a birthday message.

## What it is
The footer flex that says how long the site has survived. Set a birth date once; the counter does the sums and can switch between days, weeks, hours and live seconds.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [anlucas.neocities.org](https://anlucas.neocities.org/) - Plaque gif with copyright line and 'est.' date.
- [keymapsgb.neocities.org](https://keymapsgb.neocities.org/) - History note: 2004 Geocities, 2009 Google Sites, 2021 Neocities, with view count.
- [unicodeangel.neocities.org](https://unicodeangel.neocities.org/) - Created on and last updated timecode table.

## Anatomy
- `.ik-site-age-counter` - root paper, tokens, `data-ik-*` config
- `__frame` - inner gold border
- `__top`, `__line`, `__name` - certificate wording
- `__big`, `__num`, `__unit` - the number
- `__split` - years, months, days sentence
- `__row`, `__btn` - unit buttons
- `__joke` - rotating line by age; `__seal` - wax seal

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | paper and text |
| `--ik-border`, `--ik-border-2` | the two borders |
| `--ik-big` | number colour |
| `--ik-seal` | seal |
| `--ik-button` | buttons |
| `--ik-font`, `--ik-display-font` | fonts |

Slots: `data-ik-born` (`YYYY-MM-DD`), `data-ik-site`, the `JOKES` list.

## Behaviour
Computes the difference from the birth date. Only "seconds" mode ticks live (once a second); other modes compute once. The chosen unit is saved in `localStorage` under `ik:site-age-counter:unit`. On the anniversary, the heading pulses slowly and a birthday line shows. Reduced motion removes the pulse and the tilt.

## Accessibility
Native buttons with `aria-pressed`; the number is in plain text; no flashing (pulse is under 0.5 Hz).

## Remix ideas
- A pixel-art pocket-pet "age" egg that grows with the years.
- Chalkboard tally-mark version counting weeks.
- A gothic tombstone reading "born 2019, still haunting".
