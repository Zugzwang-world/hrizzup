# Kanji weekday calendar

## What it is
A small paper month calendar for a sidebar: weekday headers written in kanji (日 月 火 水 木 金 土), Sundays in red and Saturdays in blue, a little bird bobbing on the header, arrows to flip months, today circled, and a sprout mark on days you updated the site.

## Seen on
- [rottenware.neocities.org](https://rottenware.neocities.org): a month calendar with Japanese weekday headers next to a bird picture, lower on the home page. Ours is an original rebuild of the idea, with our own code, bird and text.

## Anatomy
- `.ik-kanji-weekday-calendar` the card (holds the tokens and the `data-ik-*` settings)
- `__head` with `__bird` (inline SVG) and `__title` / `__sub`
- `__bar` with two `__nav` buttons and the `__month` label
- `__grid` the table; cells get `__day--sun`, `__day--sat`, `__day--today`, `__day--mark`
- `__note` the line under the grid

## Customise
Change the `--ik-*` tokens on the root class: paper, ink, line, Sunday and Saturday colours, today's circle, the sprout colour, the bird colour, corner rounding and bob speed. Set `data-ik-month="YYYY-MM"` to open on a given month (otherwise the current one) and `data-ik-marks` to a comma-separated list of `YYYY-MM-DD` dates to sprout.

## Behaviour
The script builds the month grid with Sunday first, marks today and the listed dates, and redraws when the arrows are pressed. Several calendars can sit on one page.

## Accessibility
It is a real table: each header has an `abbr` with the English weekday, so screen readers say "Monday" rather than the kanji. The month label is a polite live region, today carries `aria-current="date"`, the arrows have labels, and the bird is decorative and still under reduced motion.

## Remix ideas
- Swap the bird for a cat on the roof of the card.
- Use the marks for birthdays or shrine anniversaries instead of updates.
- Put the moon phase in each cell for a night-sky site.
