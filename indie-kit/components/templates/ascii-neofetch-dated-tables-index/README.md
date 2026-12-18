# ASCII neofetch dated tables index
A text-dense terminal-style personal index: an ASCII banner next to a neofetch-style system panel, contact and profile blocks, dated pipe tables, quotations and plain link lists.

## What it is
A starter template for the austere, archival "my page is a printout" site. It is one long monospace page: a banner and system panel, a `ls`-style nav, plain text contact and profile fields, an index of titles with published and updated dates grouped under topic headings, quotations and categorised link lists. A filter box and a sort switch make the index usable.

## Seen on
- [eldritchdata.neocities.org](https://eldritchdata.neocities.org): borrows the structure and mood only: a text-heavy hacker-style page with an ASCII banner beside a neofetch-like panel, a contact block with key fingerprints, profile fields, big dated tables grouped by topic, quotations and plain categorised link lists. Every name, word and fingerprint here is invented.

## Anatomy
- `.ik-ascii-neofetch-dated-tables-index__banner` - `ascii-art-banner`; below 480px a short boxed `__banner--short` (decorative, aria-hidden) replaces the wide figlet so the name stays legible at 16px on phones
- `.ik-ascii-neofetch-dated-tables-index__sysinfo` (`__fetch`, `__swatches`) - `terminal-output-block`
- `.ik-ascii-neofetch-dated-tables-index__nav` - `navbar-button-row` (as an `ls` listing)
- `.ik-ascii-neofetch-dated-tables-index__contact` - `contact-links-card`
- `.ik-ascii-neofetch-dated-tables-index__profile` - profile fields list
- `.ik-ascii-neofetch-dated-tables-index__index` with `__tools` and `__table` - `stats-table-retro`
- `.ik-ascii-neofetch-dated-tables-index__quotes` - `quote-block-set`
- `.ik-ascii-neofetch-dated-tables-index__links` - `link-directory-categorized`
- `.ik-ascii-neofetch-dated-tables-index__footer` - last-login line with a blinking cursor

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and inset colours |
| `--ik-text`, `--ik-dim` | main and quiet text |
| `--ik-accent` | banner, keys and headings |
| `--ik-link` | link colour |
| `--ik-border` | rules and pipes |
| `--ik-heading-font`, `--ik-body-font` | font stacks (keep them monospace) |

Slots: the ASCII banner, system-panel lines, nav entries, contact lines, profile fields, table rows (title, published, updated), quotations, link lists, footer line.

## Behaviour
Typing in the filter hides non-matching rows and any group with no matches, and shows a count. The sort switch orders every table by the updated date, newest first, or back to the order you wrote them; the choice is remembered in `localStorage` under `ik:ascii-neofetch-dated-tables-index:sort`. The cursor blinks once every 1.2 seconds; reduced motion stops it.

## Accessibility
Proper tables with column headers, a labelled search field, a pressed-state sort button and a polite live count. The ASCII banner has a text label. Pale green and amber on near-black keep 4.5:1 contrast. On narrow screens the published column is dropped so nothing scrolls sideways.

## Remix ideas
- Amber-on-black monochrome monitor look with a scanline overlay.
- A paper "printout" version: dark grey on cream with a dot-matrix font stack.
- Swap the system panel for a bookshelf summary (titles read, pages left, tea consumed).
