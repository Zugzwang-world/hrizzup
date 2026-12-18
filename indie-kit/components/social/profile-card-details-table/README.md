# Profile card with details table
An old social-network profile: name, quote, photo, a key/value details table, contact buttons and a view-more-pics gallery.

## What it is
The 2000s "my page" profile, rebuilt: a bold name, a quote, a big photo, a details table (status, hometown, sign and friends), contact buttons, an about box and a pics button that unfolds a thumbnail strip. Photos are small painted scenes, no image files.

## Seen on
- [combatbaby.neocities.org](https://combatbaby.neocities.org/): a profile block with name, quote, a details key/value table and a "view more pics" button. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-profile-card-details-table` - root; `__bar` the site bar
- `__left`: `__name`, `__quote`, `__photo` (+ `--sunset` etc.), `__login`, `__contact`, `__act`, `__toast`
- `__right`: `__box` / `__box-title`, `__table` (details), `__status`, `__mood`, `__about`, `__more`, `__pics`, `__thumb`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-page`, `--ik-ink` | card colours |
| `--ik-bar`, `--ik-bar-ink` | top bar |
| `--ik-head`, `--ik-head-ink` | box titles and borders |
| `--ik-line`, `--ik-key` | table lines and key cells |
| `--ik-link` | button and link text |

Slots: details rows (add a `<tr>`), photo scene classes, contact messages in `data-ik-act`.

## Behaviour
"View more pics" shows or hides the thumbnails. Clicking a thumbnail swaps the main photo. Contact buttons show a short message that clears itself. Changing status also changes the mood row. Nothing is stored.

## Accessibility
Real table with row headers; select has a hidden label; the pics button uses `aria-expanded`; the toast is `role="status"`; photos have text labels. No motion.

## Remix ideas
- A pastel kawaii version with a heart-shaped photo and sticker "relationship" row.
- A dark gothic version with a candle-lit avatar and a "last seen: midnight" line.
- A retro-terminal "user record" version where the table is a `finger` printout.
