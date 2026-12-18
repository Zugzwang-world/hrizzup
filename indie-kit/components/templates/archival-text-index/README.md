# Archival text index (home page)
An austere single-column home page of labelled sections, with an archive that re-dresses the page as its own earlier editions.

## What it is
A quiet, document-like home page for a person who makes many kinds of things and wants them all on one long index. The Archive section is live: its buttons swap the token values so you can see "last year's" design, which doubles as a demo of restyling by tokens alone.

## Seen on
[daliwali.neocities.org](https://daliwali.neocities.org): borrows the plain stacked column of sections and the idea of keeping every old homepage version. All text and artwork here are invented.

## Anatomy
1. `__intro` - name, lede, nav and edition banner (`bookshelf-reading-list` link sits in the nav)
2. `__art` - 21 captioned thumbnails (`art-gallery-wall`)
3. `__games` - two entries with preview, logo and notes (`game-menu-home`)
4. `__journal` - list of years (`blog-post-list`)
5. `__articles` - grouped link lists (`link-directory-categorized`)
6. `__odds` - odds and ends (`link-directory-categorized`)
7. `__archive` - old editions (`archived-homepage-versions`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | paper and frame backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-visited` | text and link colours |
| `--ik-border` | rules and frames |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-measure`, `--ik-align` | column width and alignment |

The modifiers `--v2025` and `--v2024` show how a whole edition is just a different set of token values.

## Behaviour
The script draws each thumbnail from its `data-ik-seed` (stable, nothing random between visits) and wires the archive buttons to swap edition classes. Nothing is stored. Reduced motion removes the thumbnail lift.

## Accessibility
Semantic headings and lists, underlined links, visible focus, `aria-pressed` on the edition buttons, decorative thumbnails with real captions beside them.

## Remix ideas
- A dark "terminal green" edition added as a fourth archive entry.
- Replace the generated drawings with your own scans and keep the captions.
- Turn the journal years into month links with a tiny post count beside each.
