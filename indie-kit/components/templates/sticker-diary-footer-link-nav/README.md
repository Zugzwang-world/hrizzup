# Sticker diary with footer link nav
A soft, sticker-covered diary archive whose only navigation is a plain row of links at the very bottom.

## What it is
A starter home page for a gentle, diaristic personal archive: a header cluster of butterfly, flower, stars and a hopping title; a thoughts entry with a sticker row; a pet banner; an updates list with an illustration; a media log table; then the link row. Moth, Biscuit the cat and all the artwork are invented.

## Seen on
[caehdus.neocities.org](https://caehdus.neocities.org) - borrows the single stack of sticker-decorated sections, framed headings flanked by stars, and the choice to put all navigation in one footer row. Original text and art.

## Anatomy
1. `__header` - butterfly, flower, stars, animated title (pattern `sticker-pack`)
2. `__thoughts` with `__frame` and `__entry` - framed heading and diary entry (pattern `diary-entry`)
3. `__stickers` - row of four pressable stickers (pattern `sticker-pack`)
4. `__pet` - clickable pet banner (pattern `virtual-pet`)
5. `__updates` - illustration plus dated list (pattern `changelog-updates`)
6. `__medialog` - filterable table (pattern `media-log-table`)
7. `__footer` - the only nav, a text link row (pattern `footer-link-bar`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | column background |
| `--ik-surface` | entry and table background |
| `--ik-text` | main ink |
| `--ik-accent` | pink: shadows, table head |
| `--ik-accent-2` | lavender: active filter, tape |
| `--ik-highlight` | yellow: framed headings, dates |
| `--ik-link` | links and the title |
| `--ik-border` | outlines |
| `--ik-heading-font`, `--ik-font` | font stacks |
| `--ik-wiggle` | length of a sticker wiggle |

Slots: entry text, the four stickers, update list, table rows, footer links.

## Behaviour
Sticker presses wiggle them. The pet banner counts treats in `localStorage` (`ik:sticker-diary-footer-link-nav`) instead of leaving the page. Filter buttons hide table rows by kind. Reduced motion stops the title hop, butterfly, stars and wiggles.

## Accessibility
Nav is a real `<nav>` with the current page marked. The animated title has an `aria-label` and the letters are hidden. Filter buttons use `aria-pressed`; the table has a caption and header scopes.

## Remix ideas
- Autumn: rust and mustard, leaf stickers, a hedgehog instead of the cat.
- Dark "night diary" with glow-in-the-dark star stickers.
- Move the link row to a top bar for a classic layout and keep the rest.
