# Site of the month callout
A framed featured-site callout with a spinning rosette, a short review, a visit button, a site button and older/newer paging.

## What it is
The "I loved this site this month" box: a rosette with the month, the site's name, why you like it and a link, plus a way to browse past picks.

## Seen on
[philia995.neocities.org](https://philia995.neocities.org/): a featured website-of-the-month callout with a button. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-site-of-the-month-callout` - root
- `__rosette`, `__spin`, `__month` - the badge
- `__kicker`, `__name`, `__why` - text
- `__actions`, `__visit`, `__flip` - link and paging buttons
- `__button` - 176x62 button for the featured site
- `__data` - hidden list of past picks with their colours

## Customise
| Token | Controls |
|---|---|
| `--ik-a`, `--ik-b` | the two main colours (each pick can override them) |
| `--ik-card`, `--ik-ink`, `--ik-border` | card, text, outline |
| `--ik-font`, `--ik-display` | fonts |
| `--ik-spin` | rosette spin time |

Slots: each `li` in `__data` holds `data-month`, `data-name`, `data-why`, `data-a`, `data-b`.

## Behaviour
Older and newer cycle through the list and recolour the callout. Nothing is stored. Reduced motion stops the spin.

## Accessibility
Real links and buttons, visible focus, high contrast, no flashing.

## Remix ideas
- A museum plaque with a brass plate and engraved lettering.
- A pixel trophy that lifts a lid to show the review.
- A sticker-book page where each month is a peel-off sticker.
