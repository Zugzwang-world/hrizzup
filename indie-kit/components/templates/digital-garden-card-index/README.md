# Digital garden card index
A quiet bookish single-column home: top menu, greeting, year-grouped updates with a pager, a currently box, a grid of room cards, inventory, badges and credits.

## What it is
A starter for a text-first personal library site. The home page is an index: a small menu, a greeting, dated updates, a status box and then a grid of picture-and-label cards, one per section of the site. Below sit an inventory with sub-collections, a row of badges, a ring badge and a credits list.

## Seen on
[altalenae.neocities.org](https://altalenae.neocities.org) - borrows its structure and mood: the plain top menu, year-grouped short-dated updates, and the card grid that stands in for a sitemap. This is an original rebuild with invented name, copy and art.

## Anatomy
- `.ik-digital-garden-card-index` - root and page shell
- `__menu` - a row of text links with star marks (`navbar-button-row`)
- `__greeting` with `__sprig` - title and welcome text
- `__updates` with `__pager` - dated entries grouped by year, with prev/next (`changelog-update-log`, `pagination-comic-style`)
- `__currently` - reading, listening, making, mood and a stamp (`currently-widget`)
- `__cards` with `__grid`, `__pic` - the room cards and a find box (`index-card-grid`)
- `__inventory` with `__inv-links` and `__inv-panels` - six sub-collections (`inventory-grid`)
- `__buttons` with `__badges` - 88x31 style badges (`button-wall-88x31`)
- `__ring` with `__ring-badge` - one ring badge (`webring-badge-widget`)
- `__credits` - italic "Source:" lines (`credits-list`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | paper and card colours |
| `--ik-text`, `--ik-muted` | ink and secondary text |
| `--ik-accent`, `--ik-accent-2` | links and dates |
| `--ik-border` | rules and outlines |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-note` | fonts |

Slots: each room card (label, `data-ik-tags` for the search, a picture motif `__pic--*` and tone `__tone--*`), update entries per `data-ik-page`, the currently lines, inventory lists, badges and credits.

## Behaviour
Prev and next switch update pages; the find box hides cards whose label or tags do not match; inventory links swap the list shown. Nothing is stored and nothing leaves the page. Card lift is the only motion and is removed under reduced motion.

## Accessibility
Buttons, links and one search field with a visible label. The selected inventory tab carries `aria-selected`; the current menu page carries `aria-current`. The card pictures are decorative. Text is dark ink on warm paper.

## Remix ideas
- A night-garden version: dark green paper, cream text and firefly dots on the cards.
- A recipe-box version where each card is a handwritten index card with a stain.
- A research-notes version with monospace type and a tag cloud in place of the card pictures.
