# Muffin anchor tabs
Five tab buttons topped with little CSS muffins that jump to anchors on a ruled page, with a scroll-spy that follows you down.

## What it is
A row of folder-shaped tabs, each with a hand-drawn muffin (a different topping per tab) that scroll the page below to its section. The current tab joins the page and its muffin bobs; as you scroll, the highlighted tab changes by itself.

## Seen on
- [itinerae.shop](https://itinerae.shop/): five tab buttons with muffin icons that jump to anchors on the page.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-muffin-anchor-tabs` - root
- `__head`, `__shop` - the shop name label
- `__tabs` - the nav; `__tab` - each link (`aria-current="true"` on the current one); `__muffin` - the icon
- `__page` - the scrolling ruled paper; `__sec` - one section, matched to a tab by its `id`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and heading fonts |
| `--ik-page`, `--ik-ink` | paper and text |
| `--ik-tab`, `--ik-tab-active` | idle and current tab |
| `--ik-line` | outlines and shadow |
| `--ik-cup` | muffin cup colour |
| `--ik-accent` | headings, current tab text |
| `--ik-speed` | hover lift time |

Topping colour is `--ik-top`, set per tab with `:nth-child` rules. Slots: shop name, tab labels, `href`/`id` pairs, section text.

## Behaviour
Clicking a tab scrolls the paper (not the window) to the matching section. Scrolling updates the current tab: the last section whose top passed the upper third wins, and the final tab wins at the very bottom. Nothing is stored. Reduced motion uses instant jumps and stops the bob.

## Accessibility
Tabs are plain links, so they work without JavaScript as ordinary anchors. The paper is keyboard focusable so arrows and Page Down scroll it. Focus rings are thick; colours keep strong contrast.

## Remix ideas
- Sushi, dumpling or donut tabs for a food blog.
- Pressed-leaf tabs in autumn colours for a nature journal.
- Planet tabs with a starfield page for a space fan site.
