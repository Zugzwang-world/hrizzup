# Stamped update log
Dated site-update log, newest first, with tilted rubber-stamp tags per entry and a fold-out list of older updates.
## What it is
The "what's new" box from a hand-made homepage: every change to the site gets a date, a little
stamped label (seasonal, new page, guestbook, graphics) and a sentence or two. Recent entries
show straight away; the long tail of older ones folds away under a button so the page stays short.
## Seen on
- [clownfred.zone](https://clownfred.zone): a long dated list of site updates, newest first, in the main column. Ours is an original rebuild of the idea, with our own code, art and invented text.
## Anatomy
- `.ik-stamped-update-log`: the framed box with a hard drop shadow.
- `__title`: striped header with the heading in a solid pill.
- `__list` / `__entry`: one row per update.
- `__date`: a `<time>` with a machine-readable `datetime`.
- `__tag`: the tilted stamp; `--season` and `--new` change its colour.
- `__text`: the update itself.
- `__older` / `__more`: a native `<details>` holding older entries.
## Customise
Change the `--ik-*` tokens on `.ik-stamped-update-log`: colours of the frame, stripes, title pill,
dates and each kind of stamp, plus font and spacing. Add new stamp kinds with another
`__tag--name` modifier and one more token.
## Behaviour
No JavaScript. Add a new `<li>` at the top of the first list for each update and move old ones
into the `<details>` list when the box gets long.
## Accessibility
The log is a labelled section with a plain list, so screen readers announce the count. Dates use
`<time>`. The older-updates toggle is a native `<details>`/`<summary>`, keyboard operable with a
visible focus ring. Nothing animates, so reduced motion needs no extra handling.
## Remix ideas
- Swap the stripes for a seasonal pattern and change it each month.
- Add a "last updated" line under the title that repeats the newest date.
- Put a tiny inline SVG icon inside each stamp.
