# Witchy herald greeting home
Parchment personal home with an old-fashioned greeting, topics list with a drawn herb sprig, a weekly almanac, guestbook call, affiliates and a link-back button code.

## What it is
A text-first personal home page for someone who wants a quiet spot off the mainstream web, written in a playful mock-medieval voice. "thornwick hollow" and Rook are invented.

## Seen on
- [prophetesque.gay](https://prophetesque.gay): borrowed the text-led structure and mood (archaic greeting, topics intro, guestbook invitation, affiliates, link back). Ours is an original rebuild.

## Anatomy
1. `__banner` with a drawn moon `__sigil`, `__title` and `__nav` - site name and links
2. `__greeting` - archaic hello and intro with drop cap, closed by a drawn `__moons` phase divider (about-me-card)
3. `__topics` - what the site covers, with a drawn `__sprig` (about-me-card)
4. `__almanac` - moon, flower press and soup notes beside a CSS-drawn `__candle` (status)
5. `__guestbook` - invitation with `__cta` link (guestbook-classic)
6. `__affiliates` - friends list (neighbours-affiliates-list)
7. `__linkback` - `__mybutton` and copyable code (link-back-button-code)
8. `__footer` - sign-off

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface`, `--ik-banner` | parchment, cards, banner |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, headings, flourishes |
| `--ik-border` | rules and borders |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: banner and nav, greeting, topics, almanac, guestbook call, affiliates, link back, footer.

## Behaviour
No script. The link-back code sits in a read-only textarea people can select and copy.

## Accessibility
Real headings in order, decorative glyphs `aria-hidden`, labelled textarea, dotted focus rings, dark ink on parchment.

## Remix ideas
- Midnight grimoire: black page, silver ink, violet links.
- Herbalist's notebook with green ruled paper and pressed-leaf dividers.
- Bardic tavern board with wood-grain banner and chalk text.
