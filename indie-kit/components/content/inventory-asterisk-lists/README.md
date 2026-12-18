# Inventory asterisk lists
Plain-text inventory pages with UPPERCASE headings, asterisk bullets and bold labels, switched from a row of page links.

## What it is
A "what I own" page that looks like a text file: shouting headings, `*` bullets and a bold label before each item. The four pages (carry, bags, wardrobe, wishlist) swap in place.

## Seen on
- [ghostingpen.net/inventory](https://ghostingpen.net/inventory/): plain inventory pages with uppercase headings, asterisk bullets and bold category labels. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-inventory-asterisk-lists` - root, a ruled legal pad
- `__title`, `__intro`, `__nav` - heading, line and page links
- `__page` - one inventory page, with `__head` (title), `__cat` (category) and `__list` (the bullets)
- `__foot` - closing line

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-line`, `--ik-margin` | pad colours |
| `--ik-ink`, `--ik-link` | text and links |
| `--ik-font`, `--ik-size` | type |
| `--ik-bullet` | the bullet character |

Slots: page names (`data-page`), categories, items.

## Behaviour
Clicking a link shows the matching page and moves `aria-current`. Nothing is stored. No animation.

## Accessibility
Links stay links; the current one is marked; hidden pages use `hidden`.

## Remix ideas
- Dark terminal version with green `>` bullets.
- Receipt-tape paper with dotted leaders and prices.
- Museum label cards, one per item.
