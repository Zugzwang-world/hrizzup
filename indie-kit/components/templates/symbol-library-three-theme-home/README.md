# Symbol library home with three themes
An accessible community library home: picture header, button nav, live topic search, content-note gate, count table, Light/Cream/Dark themes and an artist credit footer.

## What it is
A calm, practical home page for a free library of picture symbols made by disabled artists. Type is large, targets are big, nothing moves. A long cloud of topics can be narrowed by typing, and sensitive topics show a content note you must accept first. The Look box switches between Light, Cream and Dark.

## Seen on
[aacil.neocities.org](https://aacil.neocities.org): borrows its structure and mood, an illustrated header with a tagline, a nav row, a counts table, a topic cloud with warning pages before sensitive topics, a three-theme switcher and a credits footer with a licence badge. The name, symbols and words here are all original.

## Anatomy
- `__skip` - skip link to the topics
- `__header` - symbol strip, title and tagline
- `__nav` - seven main links (`navbar-button-row`)
- `__search` - live topic filter
- `__gate` - content-note dialog (`notice-warning-boxes`)
- `__topics` - the topic cloud (`tag-cloud-nav`)
- `__stats` - counts table (`stats-table-retro`)
- `__themes` - the Light, Cream, Dark radios (`theme-switcher`)
- `__notice` - a short notice (`notice-warning-boxes`)
- `__footer` - licence badge and artist list (`credits-list`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box background |
| `--ik-text` | text |
| `--ik-accent` | links and headings |
| `--ik-border` | outlines |
| `--ik-soft` | tint for buttons and rules |
| `--ik-warn`, `--ik-warn-text` | content-note colours |
| `--ik-font-head`, `--ik-font-body` | fonts |

Add a theme as a `[data-theme="name"]` token block plus a radio. Mark a topic as sensitive with `data-warn="true"`.

## Behaviour
The script switches and remembers the theme (`ik:symbol-library-three-theme-home:theme`), filters topics as you type and reports the number of matches, and opens the content note for flagged topics. Escape or "No, go back" closes it and returns focus. Nothing animates.

## Accessibility
Skip link, labelled controls, 44px minimum targets, a flag glyph (not colour alone) for flagged topics, an alertdialog that receives focus, and all three themes tested at 4.5:1 or better.

## Remix ideas
- Add a "bigger text" button that scales the whole page 125%.
- Make a high-contrast yellow-on-black theme and a dyslexia-friendly spacing mode.
- Turn the topic cloud into a grid of picture tiles with the same filter box.
