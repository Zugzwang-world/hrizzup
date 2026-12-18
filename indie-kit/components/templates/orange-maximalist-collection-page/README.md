# Orange maximalist collection page
A long, loud, orange home page full of banners, blinkies and tiny games.

## What it is
A starter home page for a person who wants everything on one page: a sticker-hunt map game, a magic ball, a chatbox, two calendars, a clique list and a pick-a-drink tip jar. All text and art are invented.

## Seen on
[devhank.neocities.org](https://devhank.neocities.org): borrows its long single-column stack of small widgets and games and its maximalist mood. This is an original rebuild.

## Anatomy
- `__header` (heading) - banner title
- `__banners` - banner row (`banner-row`)
- `__icons` - icon links (`navbar-button-row`)
- `__blinkies` - `blinkies-150x20-set`
- `__games` - `map-collection-game`
- `__eightball` - `magic-8-ball`
- `__chat` - `chatbox-shoutbox`
- `__webring` - `webring-nav-bar`
- `__calendars` - `calendar-month`
- `__bio` - bio list
- `__cliques` - `cliques-fanlistings`
- `__tipjar` - `tip-jar-support`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, headings, links |
| `--ik-border` | borders |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: islands and stickers (script.js lists), calendar months (`data-ik-month-a`, `data-ik-month-b`), linked days, bio, cliques.

## Behaviour
Islands reveal stickers; progress, chosen book finish and chat are saved in `localStorage` under `ik:orange-maximalist-collection-page`. The ball picks a random answer. The tip jar charges nothing.

## Accessibility
Real buttons and inputs, live regions for results, visible focus. Blinkies stop under reduced motion.

## Remix ideas
- Teal and pink version with a beach map.
- Dark mode with glowing blinkies.
- Swap the sticker hunt for a recipe-card collection.
