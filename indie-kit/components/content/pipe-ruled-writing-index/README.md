# Pipe-ruled writing index
A plain-text writing index with topic headings, pipe-ruled tables and a live filter.

## What it is
An archive page that looks like a text file: `## topic` headings, and under each a table of title, published date and updated date, with `|` characters between the columns. A search box hides rows that do not match.

## Seen on
- [eldritchdata.neocities.org](https://eldritchdata.neocities.org/): pipe-delimited tables listing titles with published and updated dates, grouped by topic headings. Ours is an original rebuild of the idea with our own titles and layout.

## Anatomy
- `.ik-pipe-ruled-writing-index` - root
- `__title`, `__lead` - heading and intro
- `__find` - the filter label and input
- `__group` - one topic: an `h2` and a `__table`
- `__none` - the "no matches" line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | monospace font |
| `--ik-bg`, `--ik-ink`, `--ik-border` | page, text, frame |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-head` | topic headings |
| `--ik-pipe` | pipes and rules |
| `--ik-mark` | highlight |

Slots: add topics by copying a `__group`; add rows by copying a `tr`.

## Behaviour
Typing in the filter hides rows (and whole topics) that do not contain the text, case-insensitive. At phone width the updated column is dropped. Nothing is stored; no animation.

## Accessibility
Tables use `th scope="col"`. The input has a visible label. Pipes are CSS content.

## Remix ideas
- A green phosphor screen version with a blinking prompt.
- A card-catalogue drawer with typed index cards.
- A zine contents page with hand-drawn dividers.
