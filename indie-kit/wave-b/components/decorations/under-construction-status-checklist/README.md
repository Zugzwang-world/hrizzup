# Under-construction status checklist
Pastel under-construction sign with scrolling hazard tape, hard-hat snail, a progress bar worked out from a page to-do list and a hide-done toggle.

## What it is
The friendly "pardon our dust" box a personal site keeps on its home page while pages are still being made, upgraded from a lone construction GIF into an honest status board: a striped tape, a mascot, a short warning, a list of pages with ticks and a bar showing how far along the site is. The owner only edits the list; the numbers follow.

## Seen on
- [slushiecafe.neocities.org](https://slushiecafe.neocities.org): a Current Status box labelled under construction that warns some pages are unfinished and hold placeholder content. The tape, snail, checklist, progress bar and all text here are our own.

## Anatomy
- `.ik-under-construction-status-checklist`: the sign.
- `__tape`: scrolling hazard stripes across the top (decorative).
- `__body` with `__mascot` (inline SVG snail in a hard hat) and `__text` (`__title`, `__badge`, `__note`).
- `__meter` (role progressbar) with `__fill`.
- `__count` with `__done-num` and `__total`.
- `__list` of `__item`s, each with `data-ik-done="true"` or `"false"`.
- `__toggle`: button that hides or shows finished pages.

## Customise
| Token | What it sets |
|---|---|
| `--ik-font` | body text font |
| `--ik-heading-font` | status heading font |
| `--ik-ink` | text colour |
| `--ik-paper` | sign background and meter stripe gaps |
| `--ik-border` | outlines and offset shadow |
| `--ik-tape-a` | first tape stripe, badge and button |
| `--ik-tape-b` | second tape stripe |
| `--ik-meter-bg` | empty part of the progress bar |
| `--ik-meter-fill` | filled part of the progress bar and pressed button |
| `--ik-radius` | corner rounding |
| `--ik-tape-speed` | how long one tape scroll takes |

Content slots: the heading and badge text, the warning note, the mascot SVG, the to-do items (mark each with `data-ik-done`), the toggle's label.

## Behaviour
The script counts the items marked done, writes "x of y pages finished", sets the progress bar's width and `aria-valuenow`, and lets the bar grow in once after the page paints. The toggle hides finished items (and shows them again). Nothing is stored. With reduced motion the bar is drawn at its final width at once and the tape stands still.

## Accessibility
The bar is a `role="progressbar"` with a label and its current value; the toggle is a real `<button>` with `aria-pressed` and a dashed focus outline, and hidden items use the `hidden` attribute so screen readers skip them too. The tape is hidden from assistive tech; the snail has a text label. Dark plum text on cream and pastel stays well above 4.5:1.

## Remix ideas
- "Make it a 90s grey road sign: black-and-yellow tape, a pixel shovel instead of the snail, a chunky blue progress bar."
- "Restyle it as a cottagecore garden plot: seed packets as list items, a growing vine as the progress bar."
- "Turn it into a spooky haunted-house renovation notice with a ghost foreman and purple-orange tape."
