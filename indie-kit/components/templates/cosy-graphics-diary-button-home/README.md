# Cosy graphics, diary and button home
A warm, single-column hobbyist homepage with a button shelf, a paged diary and a sticker sheet.

## What it is
A starter template for someone who makes small graphics and writes about their days. A greeting with directory buttons opens the page; a scrolling shelf of 88x31 buttons, a dated changelog and a webring box follow; then a diary you page through with comments under each entry, and finally a sticker sheet you can collect from.

## Seen on
[humanfinny.neocities.org](https://humanfinny.neocities.org/) - borrows its friendly single column: a greeting with directory buttons, dated changelog and diary lists, a webring widget, comments, a sticker club, a button scroller and bracketed page navigation. This is an original rebuild; the notes did not describe its styling, so the look, names and text are all invented.

## Anatomy
Sections in order, with the kit pattern each corresponds to:
- `__greeting` and `__directory` - greeting with directory buttons (`pagination-comic-style` "Back to Directory" style links)
- `__buttons` (shelf, track) - `button-wall-88x31`
- `__updates` - `changelog-update-log`
- `__ring` - `webring-badge-widget`
- `__diary` and `__entry` - `diary-entry`
- `__pager` - `pagination-comic-style`
- `__comments` - `comments-thread`
- `__stickers` and `__sheet` - `sticker-sheet`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page colour |
| `--ik-surface` | boxes |
| `--ik-text` | text |
| `--ik-accent` | terracotta headings and active page |
| `--ik-sage` | green accents |
| `--ik-border` | outlines |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: diary entries (add an `<article data-entry>` and a matching pager button and starting comments), button labels and their `.b1` to `.b8` colours (the list is doubled so the loop is seamless), the `SITES` array in `script.js`, and the stickers.

## Behaviour
The scroller loops with CSS and has a pause button. The webring steps through a list of invented sites or picks one at random. Pager buttons show one diary entry at a time. Comments stay in the browser (`localStorage`, `ik:cosy-graphics-diary-button-home`); a real site would use a comment service. Stickers toggle on and off with a count. Reduced motion stops the scroller and lets you scroll it by hand.

## Accessibility
Every control is a button or link, stickers announce `aria-pressed`, the current diary page is marked `aria-current`, and the decorative button strip is hidden from screen readers.

## Remix ideas
- A dark-mode "night shift" version in plum and lamplight with firefly stickers.
- Turn the diary into a garden journal with seasonal pager labels.
- Replace the button shelf with a postage-stamp collection scrolling past.
