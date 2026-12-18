# Plain portrait and dated feed home
A friendly writer's homepage where a long, tagged, newest-first update feed is the main event.

## What it is
A starter template for a writer or game maker who wants a plain, warm homepage: a portrait and welcome, a bold row of links, a short bio, a portfolio list, an announcement flanked by two wiggling stickers, and a long update log you can filter by label. Fill in your own name, links and entries.

## Seen on
[emreed.net](https://emreed.net) - borrows its plain single-column structure: portrait, link row, bio, portfolio, and an update feed that is most of the page. This is an original rebuild; all names, text and art are invented.

## Anatomy
Sections in order, with the kit pattern each one corresponds to:
- `__hello` (portrait, title, welcome) - `about-me-card`
- `__links` (blog, RSS, games, fediverse, newsletter, email) - `contact-links-card`
- `__about` - `about-me-card`
- `__portfolio` - a plain list of your work
- `__announce` with two `__wow` stickers - `wow-gif-flanking-announcement`
- `__updates` with `__filters` and `__log` - `changelog-update-log`
- `__signup` - `mailing-list-signup`
- `__footer` with `__sign` and the button code cell - `guestbook-classic` and `link-back-button-code`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page paper colour |
| `--ik-surface` | boxes, feed and footer cells |
| `--ik-text` | body text |
| `--ik-accent` | labels, announcement, highlights |
| `--ik-link` | link colour |
| `--ik-border` | rules and borders |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-label` | the three type roles |

Slots: every `<li data-label="...">` in the feed (labels are `blog`, `game`, `zine`, `note`; add buttons with the same `data-filter` for new ones), the portrait SVG, the link row, the announcement text and the button code.

## Behaviour
The script filters the feed by label and updates the entry count, shows a thank-you on the signup (nothing is sent), and copies the link-back code. It stores nothing. Reduced motion stops the sticker wiggle.

## Accessibility
Filters are buttons with `aria-pressed`; the form has a label; the feed is an ordered list; stickers are `aria-hidden`. Link colour on the paper background is well above 4.5:1.

## Remix ideas
- Swap the paper for a dark notebook page with chalky links for a night-owl writer.
- Turn the feed labels into emoji tags and add a monthly archive header.
- Replace the portrait with a hand-drawn mascot and the stickers with the mascot's face.
